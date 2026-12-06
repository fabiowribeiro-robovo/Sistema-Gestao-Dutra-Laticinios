import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Undo2 } from "lucide-react";
import { useState } from "react";

import type { Field } from "@/components/EntityDialog";
import { AddButton, PageHeader, Panel, ResourceTable, RouteError, useSave, type Column } from "@/components/ResourcePage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { rowsQuery, updateRow, type Row } from "@/lib/db";
import { financeSummary, isOverdue } from "@/lib/finance";
import { formatDate, formatMoney, todayIso } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/financeiro")({
  head: () => ({
    meta: [
      { title: "Contas a pagar e receber — Dutra Laticínios" },
      { name: "description", content: "Controle das contas a pagar e a receber do laticínio." },
      { property: "og:title", content: "Contas a pagar e receber — Dutra Laticínios" },
      { property: "og:description", content: "Controle das contas a pagar e a receber do laticínio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(rowsQuery("financial_entries"));
    await context.queryClient.ensureQueryData(rowsQuery("customers"));
  },
  errorComponent: RouteError,
  notFoundComponent: RouteError,
  component: FinancePage,
});

type Entry = Row<"financial_entries">;

const baseFields = (paidLabel: string): Field[] => [
  { name: "description", label: "Descrição", required: true, wide: true },
  { name: "category", label: "Categoria", placeholder: "Ex.: Fornecedores, Energia, Folha" },
  { name: "amount", label: "Valor (R$)", type: "number", required: true },
  { name: "due_date", label: "Vencimento", type: "date", required: true },
  { name: "paid_at", label: paidLabel, type: "date", nullable: true },
  { name: "notes", label: "Observações", type: "textarea" },
];

function FinancePage() {
  const [receberOpen, setReceberOpen] = useState(false);
  const [pagarOpen, setPagarOpen] = useState(false);
  const { data: entries } = useSuspenseQuery(rowsQuery("financial_entries"));
  const { data: customers } = useSuspenseQuery(rowsQuery("customers"));
  const today = todayIso();
  const summary = financeSummary(entries, today);
  const customerNames = new Map(customers.map((c) => [c.id, c.name]));

  const settle = useSave(
    (e: Entry) => updateRow("financial_entries", e.id, { paid_at: e.paid_at ? null : today }),
    "Conta atualizada.",
  );

  const columns = (paidWord: string): Column<Entry>[] => [
    {
      header: "Descrição",
      cell: (e) => (
        <div>
          <p className="font-medium">{e.description}</p>
          <p className="text-xs text-muted-foreground">
            {[e.category, e.customer_id ? customerNames.get(e.customer_id) : null].filter(Boolean).join(" · ") || "Sem categoria"}
          </p>
        </div>
      ),
    },
    { header: "Vencimento", cell: (e) => formatDate(e.due_date) },
    { header: "Valor", cell: (e) => <span className="font-semibold">{formatMoney(e.amount)}</span> },
    {
      header: "Situação",
      cell: (e) =>
        e.paid_at ? (
          <Badge variant="secondary">
            {paidWord} em {formatDate(e.paid_at)}
          </Badge>
        ) : isOverdue(e, today) ? (
          <Badge variant="destructive">Em atraso</Badge>
        ) : (
          <Badge variant="outline">Em aberto</Badge>
        ),
    },
  ];

  const actions = (label: string) => (e: Entry) => (
    <Button variant="outline" size="sm" onClick={() => settle.mutate(e)}>
      {e.paid_at ? <Undo2 /> : <Check />}
      {e.paid_at ? "Reabrir" : label}
    </Button>
  );

  const receberFields: Field[] = [
    ...baseFields("Recebido em"),
    {
      name: "customer_id",
      label: "Cliente",
      type: "select",
      nullable: true,
      options: customers.map((c) => ({ value: c.id, label: c.name })),
    },
  ];

  const cards = [
    { label: "A receber", value: summary.aReceber, hint: `${formatMoney(summary.receberAtrasado)} em atraso`, tone: "text-success" },
    { label: "A pagar", value: summary.aPagar, hint: `${formatMoney(summary.pagarAtrasado)} em atraso`, tone: "text-destructive" },
    { label: "Saldo previsto", value: summary.saldoPrevisto, hint: "A receber menos a pagar", tone: "text-foreground" },
  ];

  return (
    <>
      <PageHeader title="Contas a pagar e receber" description="Lance as contas, acompanhe os vencimentos e dê baixa quando forem quitadas." />

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <Panel key={c.label} className="p-5">
            <p className="text-sm text-muted-foreground">{c.label}</p>
            <p className={`mt-1 text-2xl font-semibold ${c.tone}`}>{formatMoney(c.value)}</p>
            <p className="mt-1 text-xs text-muted-foreground">{c.hint}</p>
          </Panel>
        ))}
      </div>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Contas a receber</h2>
        <AddButton label="Nova conta a receber" onClick={() => setReceberOpen(true)} />
      </div>
      <ResourceTable
        table="financial_entries"
        columns={columns("Recebido")}
        fields={receberFields}
        itemName="conta a receber"
        emptyText="Nenhuma conta a receber. As vendas registradas aparecem aqui automaticamente."
        filter={(e) => e.kind === "receber"}
        fixedValues={{ kind: "receber" }}
        defaults={{ due_date: today }}
        rowActions={actions("Receber")}
        dialogOpen={receberOpen}
        onDialogOpenChange={setReceberOpen}
      />

      <div className="mt-10 mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Contas a pagar</h2>
        <AddButton label="Nova conta a pagar" onClick={() => setPagarOpen(true)} />
      </div>
      <ResourceTable
        table="financial_entries"
        columns={columns("Pago")}
        fields={baseFields("Pago em")}
        itemName="conta a pagar"
        emptyText="Nenhuma conta a pagar lançada ainda."
        filter={(e) => e.kind === "pagar"}
        fixedValues={{ kind: "pagar" }}
        defaults={{ due_date: today }}
        rowActions={actions("Pagar")}
        dialogOpen={pagarOpen}
        onDialogOpenChange={setPagarOpen}
      />
    </>
  );
}
