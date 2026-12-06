import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ShoppingBag } from "lucide-react";
import { useState } from "react";

import type { Field } from "@/components/EntityDialog";
import { AddButton, PageHeader, ResourceTable, RouteError, type Column } from "@/components/ResourcePage";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { rowsQuery, type Row } from "@/lib/db";
import { formatDate, formatMoney, formatQty } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/clientes")({
  head: () => ({
    meta: [
      { title: "Clientes — Dutra Laticínios" },
      { name: "description", content: "Cadastro de clientes e histórico das últimas compras." },
      { property: "og:title", content: "Clientes — Dutra Laticínios" },
      { property: "og:description", content: "Cadastro de clientes e histórico das últimas compras." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(rowsQuery("customers"));
    await context.queryClient.ensureQueryData(rowsQuery("sales"));
  },
  errorComponent: RouteError,
  notFoundComponent: RouteError,
  component: CustomersPage,
});

type Customer = Row<"customers">;

const fields: Field[] = [
  { name: "name", label: "Nome ou razão social", required: true, wide: true },
  { name: "document", label: "CPF ou CNPJ" },
  { name: "phone", label: "Telefone" },
  { name: "email", label: "E-mail" },
  { name: "city", label: "Cidade" },
  { name: "address", label: "Endereço", wide: true },
  { name: "notes", label: "Observações", type: "textarea" },
];

function CustomersPage() {
  const [open, setOpen] = useState(false);
  const [viewing, setViewing] = useState<Customer | null>(null);
  const { data: sales } = useSuspenseQuery(rowsQuery("sales"));

  // Sales arrive newest first, so the first one seen per customer is the latest.
  const lastSale = new Map<string, (typeof sales)[number]>();
  for (const s of sales) if (s.customer_id && !lastSale.has(s.customer_id)) lastSale.set(s.customer_id, s);

  const columns: Column<Customer>[] = [
    {
      header: "Cliente",
      cell: (c) => (
        <div>
          <p className="font-medium">{c.name}</p>
          <p className="text-xs text-muted-foreground">{c.document || "Sem documento"}</p>
        </div>
      ),
    },
    { header: "Telefone", cell: (c) => c.phone || "—" },
    { header: "Cidade", cell: (c) => c.city || "—" },
    {
      header: "Última compra",
      cell: (c) => {
        const s = lastSale.get(c.id);
        return s ? `${formatDate(s.sale_date)} · ${formatMoney(s.total)}` : "Ainda não comprou";
      },
    },
  ];

  const purchases = viewing ? sales.filter((s) => s.customer_id === viewing.id) : [];
  const total = purchases.reduce((sum, s) => sum + Number(s.total ?? 0), 0);

  return (
    <>
      <PageHeader title="Clientes" description="Cadastro de clientes com o histórico das últimas compras.">
        <AddButton label="Novo cliente" onClick={() => setOpen(true)} />
      </PageHeader>

      <ResourceTable
        table="customers"
        columns={columns}
        fields={fields}
        itemName="cliente"
        emptyText="Nenhum cliente cadastrado ainda. Clique em “Novo cliente” para começar."
        dialogOpen={open}
        onDialogOpenChange={setOpen}
        rowActions={(c) => (
          <Button variant="outline" size="sm" onClick={() => setViewing(c)}>
            <ShoppingBag />
            Compras
          </Button>
        )}
      />

      <Dialog open={viewing !== null} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Últimas compras</DialogTitle>
            <DialogDescription>
              {viewing?.name} · {purchases.length} {purchases.length === 1 ? "compra" : "compras"} · total {formatMoney(total)}
            </DialogDescription>
          </DialogHeader>
          {purchases.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">Este cliente ainda não tem compras registradas.</p>
          ) : (
            <ul className="divide-y divide-border">
              {purchases.slice(0, 15).map((s) => (
                <li key={s.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{s.product_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(s.sale_date)} · {formatQty(s.quantity)} × {formatMoney(s.unit_price)}
                    </p>
                  </div>
                  <span className="font-semibold">{formatMoney(s.total)}</span>
                </li>
              ))}
            </ul>
          )}
          <Button asChild variant="outline">
            <Link to="/vendas">Registrar nova venda</Link>
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
