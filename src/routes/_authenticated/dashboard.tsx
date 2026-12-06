import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, Sparkles } from "lucide-react";
import { useState } from "react";
import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";

import { PageHeader, Panel, RouteError } from "@/components/ResourcePage";
import { Button } from "@/components/ui/button";
import { rowsQuery } from "@/lib/db";
import { loadDemoData } from "@/lib/demo";
import { financeSummary, isOverdue, monthlyProjection } from "@/lib/finance";
import { addDays, formatDate, formatMoney, formatQty, todayIso } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Painel — Dutra Laticínios" },
      { name: "description", content: "Receitas e despesas presentes e futuras da Dutra Laticínios." },
      { property: "og:title", content: "Painel — Dutra Laticínios" },
      { property: "og:description", content: "Receitas e despesas presentes e futuras da Dutra Laticínios." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(rowsQuery("financial_entries"));
    await context.queryClient.ensureQueryData(rowsQuery("products"));
    await context.queryClient.ensureQueryData(rowsQuery("vehicles"));
  },
  errorComponent: RouteError,
  notFoundComponent: RouteError,
  component: DashboardPage,
});

function DashboardPage() {
  const queryClient = useQueryClient();
  const [loadingDemo, setLoadingDemo] = useState(false);
  const { data: entries } = useSuspenseQuery(rowsQuery("financial_entries"));
  const { data: products } = useSuspenseQuery(rowsQuery("products"));
  const { data: vehicles } = useSuspenseQuery(rowsQuery("vehicles"));

  const today = todayIso();
  const summary = financeSummary(entries, today);
  const projection = monthlyProjection(entries, today);
  const upcoming = entries.filter((e) => !e.paid_at).slice(0, 8);
  const lowStock = products.filter((p) => Number(p.stock_qty) <= Number(p.min_stock));
  const soon = addDays(today, 30);
  const licensing = vehicles.filter((v) => v.active && v.licensing_due && v.licensing_due <= soon);
  const isEmpty = entries.length === 0 && products.length === 0;

  async function handleDemo() {
    setLoadingDemo(true);
    try {
      await loadDemoData();
      await queryClient.invalidateQueries();
      toast.success("Dados de exemplo carregados.");
    } catch {
      toast.error("Não foi possível carregar os dados de exemplo.");
    } finally {
      setLoadingDemo(false);
    }
  }

  const cards = [
    { label: "Recebido neste mês", value: summary.recebidoMes, tone: "text-success" },
    { label: "Pago neste mês", value: summary.pagoMes, tone: "text-destructive" },
    { label: "A receber", value: summary.aReceber, tone: "text-success" },
    { label: "A pagar", value: summary.aPagar, tone: "text-destructive" },
  ];

  return (
    <>
      <PageHeader title="Painel" description="Receitas e despesas de hoje e dos próximos meses, para planejar com calma." />

      {isEmpty && (
        <Panel className="mb-8 flex flex-wrap items-center justify-between gap-4 bg-accent p-6">
          <div className="min-w-0">
            <p className="font-display text-xl font-semibold text-accent-foreground">Seu sistema está pronto para começar</p>
            <p className="mt-1 text-sm text-accent-foreground/80">
              Cadastre seus produtos pelo menu ou carregue dados fictícios para ver tudo funcionando.
            </p>
          </div>
          <Button onClick={() => void handleDemo()} disabled={loadingDemo}>
            <Sparkles />
            {loadingDemo ? "Carregando…" : "Carregar dados de exemplo"}
          </Button>
        </Panel>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Panel key={c.label} className="p-5">
            <p className="text-sm text-muted-foreground">{c.label}</p>
            <p className={`mt-1 text-2xl font-semibold ${c.tone}`}>{formatMoney(c.value)}</p>
          </Panel>
        ))}
      </div>

      <Panel className="mt-6 p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Receitas e despesas por mês</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Dois meses anteriores, o mês atual e os cinco seguintes. Contas em atraso contam no mês atual.
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Saldo previsto das contas em aberto</p>
            <p className={`text-2xl font-semibold ${summary.saldoPrevisto < 0 ? "text-destructive" : "text-success"}`}>
              {formatMoney(summary.saldoPrevisto)}
            </p>
          </div>
        </div>
        <div className="mt-6 h-80" data-testid="grafico-mensal">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={projection} margin={{ left: 8, right: 8 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} stroke="var(--muted-foreground)" fontSize={12} />
              <YAxis
                tickLine={false}
                axisLine={false}
                stroke="var(--muted-foreground)"
                fontSize={12}
                width={56}
                tickFormatter={(v: number) => (Math.abs(v) >= 1000 ? `${Math.round(v / 1000)} mil` : String(v))}
              />
              <Tooltip
                formatter={(value: number, name: string) => [formatMoney(value), name]}
                contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", background: "var(--card)" }}
              />
              <Legend />
              <Bar dataKey="receitas" name="Receitas" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
              <Bar dataKey="despesas" name="Despesas" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
              <Line dataKey="acumulado" name="Saldo acumulado" stroke="var(--chart-3)" strokeWidth={3} dot={{ r: 3 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th className="py-2 font-medium">Mês</th>
                <th className="py-2 text-right font-medium">Receitas</th>
                <th className="py-2 text-right font-medium">Despesas</th>
                <th className="py-2 text-right font-medium">Saldo do mês</th>
              </tr>
            </thead>
            <tbody>
              {projection.map((p) => (
                <tr key={p.month} className="border-t border-border">
                  <td className="py-2">
                    {p.label}
                    {p.future && <span className="ml-2 text-xs text-muted-foreground">previsto</span>}
                  </td>
                  <td className="py-2 text-right">{formatMoney(p.receitas)}</td>
                  <td className="py-2 text-right">{formatMoney(p.despesas)}</td>
                  <td className={`py-2 text-right font-semibold ${p.saldo < 0 ? "text-destructive" : "text-success"}`}>
                    {formatMoney(p.saldo)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel className="p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Próximos vencimentos</h2>
            <Link to="/financeiro" className="text-sm font-medium text-primary hover:underline">
              Ver todas
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">Nenhuma conta em aberto.</p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {upcoming.map((e) => (
                <li key={e.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-2.5 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{e.description}</p>
                    <p className={isOverdue(e, today) ? "text-xs font-medium text-destructive" : "text-xs text-muted-foreground"}>
                      {isOverdue(e, today) ? "Em atraso desde " : "Vence em "}
                      {formatDate(e.due_date)}
                    </p>
                  </div>
                  <span className={e.kind === "receber" ? "font-semibold text-success" : "font-semibold text-destructive"}>
                    {e.kind === "receber" ? "+" : "−"} {formatMoney(e.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel className="p-6">
          <h2 className="text-xl font-semibold">Pontos de atenção</h2>
          {lowStock.length === 0 && licensing.length === 0 && summary.pagarAtrasado === 0 && summary.receberAtrasado === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">Tudo em ordem por aqui.</p>
          ) : (
            <ul className="mt-3 space-y-3 text-sm">
              {summary.pagarAtrasado > 0 && (
                <Alert text={`${formatMoney(summary.pagarAtrasado)} em contas a pagar em atraso`} />
              )}
              {summary.receberAtrasado > 0 && (
                <Alert text={`${formatMoney(summary.receberAtrasado)} a receber em atraso`} />
              )}
              {lowStock.map((p) => (
                <Alert key={p.id} text={`Estoque baixo: ${p.name} (${formatQty(p.stock_qty)} ${p.unit}, mínimo ${formatQty(p.min_stock)})`} />
              ))}
              {licensing.map((v) => (
                <Alert key={v.id} text={`Licenciamento do veículo ${v.plate} vence em ${formatDate(v.licensing_due)}`} />
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}

function Alert({ text }: { text: string }) {
  return (
    <li className="flex items-start gap-2">
      <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
      <span>{text}</span>
    </li>
  );
}
