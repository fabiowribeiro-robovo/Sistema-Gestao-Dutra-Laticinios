import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { EntityDialog, type Field, type Values } from "@/components/EntityDialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { deleteRow, insertRow, rowsQuery, updateRow, type Row, type TableName } from "@/lib/db";

/** An error whose message is written for the person using the app. */
export class UserError extends Error {}

export type Column<R> = { header: string; cell: (row: R) => ReactNode; className?: string };

export function PageHeader({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-3xl font-semibold text-foreground">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-border bg-card shadow-soft ${className}`}>{children}</div>;
}

/** Saves through `fn`, then refreshes every list, since one change can touch several of them. */
export function useSave<A>(fn: (args: A) => Promise<unknown>, successMessage: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      toast.success(successMessage);
    },
    onError: (error) =>
      toast.error(error instanceof UserError ? error.message : "Não foi possível salvar. Tente novamente."),
  });
}

export function ResourceTable<T extends TableName>({
  table,
  columns,
  fields,
  itemName,
  emptyText,
  filter,
  fixedValues,
  defaults,
  canEdit = true,
  transform,
  rowActions,
  dialogOpen,
  onDialogOpenChange,
}: {
  table: T;
  columns: Column<Row<T>>[];
  fields: Field[];
  itemName: string;
  emptyText: string;
  filter?: (row: Row<T>) => boolean;
  fixedValues?: Values;
  defaults?: Values;
  canEdit?: boolean;
  /** Adjusts or validates the form values before a new record is saved. */
  transform?: (values: Values) => Values;
  rowActions?: (row: Row<T>) => ReactNode;
  dialogOpen: boolean;
  onDialogOpenChange: (open: boolean) => void;
}) {
  const { data } = useSuspenseQuery(rowsQuery(table));
  const rows = filter ? data.filter(filter) : data;
  const [editing, setEditing] = useState<Row<T> | null>(null);
  const [deleting, setDeleting] = useState<Row<T> | null>(null);

  const save = useSave(
    (values: Values) =>
      editing
        ? updateRow(table, editing.id, values)
        : insertRow(table, { ...(transform ? transform(values) : values), ...fixedValues }),
    "Salvo.",
  );
  const remove = useSave((id: string) => deleteRow(table, id), "Excluído.");

  return (
    <>
      <Panel className="overflow-x-auto">
        {rows.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-muted-foreground">{emptyText}</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((c) => (
                  <TableHead key={c.header} className={c.className}>
                    {c.header}
                  </TableHead>
                ))}
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  {columns.map((c) => (
                    <TableCell key={c.header} className={c.className}>
                      {c.cell(row)}
                    </TableCell>
                  ))}
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      {rowActions?.(row)}
                      {canEdit && (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Editar ${itemName}`}
                          onClick={() => {
                            setEditing(row);
                            onDialogOpenChange(true);
                          }}
                        >
                          <Pencil />
                        </Button>
                      )}
                      <Button variant="ghost" size="icon" aria-label={`Excluir ${itemName}`} onClick={() => setDeleting(row)}>
                        <Trash2 className="text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Panel>

      <EntityDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          onDialogOpenChange(open);
          if (!open) setEditing(null);
        }}
        title={editing ? `Editar ${itemName}` : `Novo cadastro de ${itemName}`}
        fields={fields}
        initial={(editing as Values | null) ?? defaults ?? {}}
        onSubmit={(values) => save.mutateAsync(values)}
      />

      <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir {itemName}?</AlertDialogTitle>
            <AlertDialogDescription>Esta ação não pode ser desfeita.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleting) remove.mutate(deleting.id);
                setDeleting(null);
              }}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button onClick={onClick}>
      <Plus />
      {label}
    </Button>
  );
}

export function RouteError() {
  return (
    <Panel className="p-8 text-center text-sm text-muted-foreground">
      Não foi possível carregar os dados. Atualize a página para tentar de novo.
    </Panel>
  );
}
