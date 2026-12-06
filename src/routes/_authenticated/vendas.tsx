import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import { useState } from "react";

import type { Field, Values } from "@/components/EntityDialog";
import { AddButton, PageHeader, ResourceTable, RouteError, UserError, type Column } from "@/components/ResourcePage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { rowsQuery, type Row } from "@/lib/db";
import { formatDate, formatMoney, formatQty, todayIso } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/vendas")({
  head: () => ({
    meta: [
      { title: "Vendas — Dutra Laticínios" },
      { name: "description", content: "Registro de vendas com baixa automática no estoque." },
      { property: "og:title", content: "Vendas — Dutra Laticínios" },
      { property: "og:description", content: "Registro de vendas com baixa automática no estoque." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(rowsQuery("sales"));
    await context.queryClient.ensureQueryData(rowsQuery("customers"));
    await context.queryClient.ensureQueryData(rowsQuery("products"));
  },
  errorComponent: RouteError,
  notFoundComponent: RouteError,
  component: SalesPage,
});

type Sale = Row<"sales">;

function SalesPage() {
  const [open, setOpen] = useState(false);
  const { data: customers } = useSuspenseQuery(rowsQuery("customers"));
  const { data: products } = useSuspenseQuery(rowsQuery("products"));
  const customerNames = new Map(customers.map((c) => [c.id, c.name]));

  const fields: Field[] = [
    {
      name: "customer_id",
      label: "Cliente",
      type: "select",
      nullable: true,
      options: customers.map((c) => ({ value: c.id, label: c.name })),
    },
    {
      name: "product_id",
      label: "Produto",
      type: "select",
      required: true,
      options: products.map((p) => ({
        value: p.id,
        label: `${p.name} — ${formatMoney(p.price)} (estoque: ${formatQty(p.stock_qty)} ${p.unit})`,
      })),
    },
    { name: "quantity", label: "Quantidade", type: "number", step: "0.001", required: true },
    { name: "unit_price", label: "Preço unitário (R$)", type: "number", nullable: true, placeholder: "Vazio = preço do cadastro" },
    { name: "sale_date", label: "Data da venda", type: "date", required: true },
    { name: "due_date", label: "Vencimento (se for a prazo)", type: "date", nullable: true },
    { name: "paid", label: "Já foi paga", type: "checkbox" },
    { name: "notes", label: "Observações", type: "textarea" },
  ];

  function prepare(values: Values): Values {
    const product = products.find((p) => p.id === values["product_id"]);
    if (!product) throw new UserError("Escolha um produto.");
    const quantity = Number(values["quantity"]);
    if (!(quantity > 0)) throw new UserError("Informe uma quantidade maior que zero.");
    if (quantity > Number(product.stock_qty)) {
      throw new UserError(`Estoque insuficiente: há ${formatQty(product.stock_qty)} ${product.unit} de ${product.name}.`);
    }
    return {
      ...values,
      quantity,
      unit_price: values["unit_price"] ?? product.price,
      product_name: product.name,
    };
  }

  const columns: Column<Sale>[] = [
    { header: "Data", cell: (s) => formatDate(s.sale_date) },
    { header: "Cliente", cell: (s) => (s.customer_id ? (customerNames.get(s.customer_id) ?? "—") : "Sem cadastro") },
    { header: "Produto", cell: (s) => `${formatQty(s.quantity)} × ${s.product_name}` },
    { header: "Total", cell: (s) => <span className="font-semibold">{formatMoney(s.total)}</span> },
    {
      header: "Pagamento",
      cell: (s) => (s.paid ? <Badge variant="secondary">À vista</Badge> : <Badge variant="outline">A prazo</Badge>),
    },
  ];

  return (
    <>
      <PageHeader title="Vendas" description="Cada venda baixa o estoque e gera uma conta a receber automaticamente.">
        <Button asChild variant="outline">
          <Link to="/notas-fiscais">
            <FileText />
            Emitir nota fiscal
          </Link>
        </Button>
        <AddButton label="Nova venda" onClick={() => setOpen(true)} />
      </PageHeader>

      <ResourceTable
        table="sales"
        columns={columns}
        fields={fields}
        itemName="venda"
        emptyText={
          products.length === 0
            ? "Cadastre um produto antes de registrar a primeira venda."
            : "Nenhuma venda registrada ainda. Clique em “Nova venda”."
        }
        defaults={{ sale_date: todayIso(), paid: true }}
        canEdit={false}
        transform={prepare}
        dialogOpen={open}
        onDialogOpenChange={setOpen}
      />
      <p className="mt-3 text-xs text-muted-foreground">
        Ao excluir uma venda, o estoque é devolvido e a conta a receber correspondente é removida.
      </p>
    </>
  );
}
