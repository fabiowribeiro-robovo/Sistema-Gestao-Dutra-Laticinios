import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownUp } from "lucide-react";
import { useState } from "react";

import { EntityDialog, type Field } from "@/components/EntityDialog";
import { AddButton, PageHeader, Panel, ResourceTable, RouteError, useSave, type Column } from "@/components/ResourcePage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { insertRow, rowsQuery, type Row } from "@/lib/db";
import { formatDate, formatMoney, formatQty, todayIso } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/produtos")({
  head: () => ({
    meta: [
      { title: "Produtos e estoque — Dutra Laticínios" },
      { name: "description", content: "Cadastro de produtos e controle de estoque do laticínio." },
      { property: "og:title", content: "Produtos e estoque — Dutra Laticínios" },
      { property: "og:description", content: "Cadastro de produtos e controle de estoque do laticínio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(rowsQuery("products"));
    await context.queryClient.ensureQueryData(rowsQuery("stock_movements"));
  },
  errorComponent: RouteError,
  notFoundComponent: RouteError,
  component: ProductsPage,
});

type Product = Row<"products">;

const UNITS = ["un", "kg", "L", "cx", "pç"].map((u) => ({ value: u, label: u }));

const fields: Field[] = [
  { name: "name", label: "Nome do produto", required: true, wide: true, placeholder: "Ex.: Queijo Minas Frescal 500 g" },
  { name: "category", label: "Categoria", placeholder: "Ex.: Queijos" },
  { name: "unit", label: "Unidade", type: "select", options: UNITS, required: true },
  { name: "price", label: "Preço de venda (R$)", type: "number" },
  { name: "cost", label: "Custo (R$)", type: "number" },
  { name: "stock_qty", label: "Estoque atual", type: "number", step: "0.001" },
  { name: "min_stock", label: "Estoque mínimo", type: "number", step: "0.001" },
];

const movementFields: Field[] = [
  {
    name: "kind",
    label: "Tipo",
    type: "select",
    required: true,
    options: [
      { value: "entrada", label: "Entrada (produção ou compra)" },
      { value: "saida", label: "Saída (perda, uso ou ajuste)" },
    ],
  },
  { name: "quantity", label: "Quantidade", type: "number", step: "0.001", required: true },
  { name: "moved_at", label: "Data", type: "date", required: true },
  { name: "note", label: "Observação", wide: true },
];

const isLow = (p: Product) => Number(p.stock_qty) <= Number(p.min_stock);

const columns: Column<Product>[] = [
  {
    header: "Produto",
    cell: (p) => (
      <div>
        <p className="font-medium">{p.name}</p>
        <p className="text-xs text-muted-foreground">{p.category || "Sem categoria"}</p>
      </div>
    ),
  },
  { header: "Preço", cell: (p) => formatMoney(p.price) },
  {
    header: "Estoque",
    cell: (p) => (
      <div className="flex items-center gap-2">
        <span className="font-medium">
          {formatQty(p.stock_qty)} {p.unit}
        </span>
        {isLow(p) && <Badge variant="destructive">Estoque baixo</Badge>}
      </div>
    ),
  },
  { header: "Mínimo", cell: (p) => `${formatQty(p.min_stock)} ${p.unit}` },
];

function ProductsPage() {
  const [open, setOpen] = useState(false);
  const [moving, setMoving] = useState<Product | null>(null);
  const { data: products } = useSuspenseQuery(rowsQuery("products"));
  const { data: movements } = useSuspenseQuery(rowsQuery("stock_movements"));
  const names = new Map(products.map((p) => [p.id, p]));
  const move = useSave(
    (values: Record<string, unknown>) => insertRow("stock_movements", { ...values, product_id: moving?.id }),
    "Estoque atualizado.",
  );

  return (
    <>
      <PageHeader title="Produtos e estoque" description="Cadastre os produtos e acompanhe o que há em estoque.">
        <AddButton label="Novo produto" onClick={() => setOpen(true)} />
      </PageHeader>

      <ResourceTable
        table="products"
        columns={columns}
        fields={fields}
        itemName="produto"
        emptyText="Nenhum produto cadastrado ainda. Clique em “Novo produto” para começar."
        defaults={{ unit: "un" }}
        dialogOpen={open}
        onDialogOpenChange={setOpen}
        rowActions={(p) => (
          <Button variant="outline" size="sm" onClick={() => setMoving(p)}>
            <ArrowDownUp />
            Movimentar
          </Button>
        )}
      />

      <h2 className="mt-10 mb-3 text-xl font-semibold">Últimas movimentações</h2>
      <Panel>
        {movements.length === 0 ? (
          <p className="px-6 py-8 text-center text-sm text-muted-foreground">Nenhuma movimentação registrada.</p>
        ) : (
          <ul className="divide-y divide-border">
            {movements.slice(0, 10).map((m) => {
              const product = names.get(m.product_id);
              return (
                <li key={m.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{product?.name ?? "Produto"}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {formatDate(m.moved_at)}
                      {m.note ? ` · ${m.note}` : ""}
                    </p>
                  </div>
                  <span className={m.kind === "entrada" ? "font-semibold text-success" : "font-semibold text-destructive"}>
                    {m.kind === "entrada" ? "+" : "−"}
                    {formatQty(m.quantity)} {product?.unit ?? ""}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <EntityDialog
        open={moving !== null}
        onOpenChange={(o) => !o && setMoving(null)}
        title="Movimentar estoque"
        description={moving ? `${moving.name} — em estoque: ${formatQty(moving.stock_qty)} ${moving.unit}` : ""}
        fields={movementFields}
        initial={{ kind: "entrada", moved_at: todayIso() }}
        submitLabel="Registrar"
        onSubmit={(values) => move.mutateAsync(values)}
      />
    </>
  );
}
