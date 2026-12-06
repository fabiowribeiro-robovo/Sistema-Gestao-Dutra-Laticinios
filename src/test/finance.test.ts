import { describe, expect, it } from "vitest";

import { financeSummary, monthlyProjection } from "@/lib/finance";

const today = "2026-12-06";
const entries = [
  { kind: "receber", amount: 1000, due_date: "2026-12-01", paid_at: "2026-12-02" },
  { kind: "receber", amount: 500, due_date: "2027-01-10", paid_at: null },
  { kind: "pagar", amount: 300, due_date: "2026-12-20", paid_at: null },
  { kind: "pagar", amount: 200, due_date: "2026-11-15", paid_at: null }, // overdue
  { kind: "pagar", amount: 400, due_date: "2026-11-05", paid_at: "2026-11-05" },
];

describe("financeSummary", () => {
  it("separates what was settled this month from what is still open", () => {
    const s = financeSummary(entries, today);
    expect(s.recebidoMes).toBe(1000);
    expect(s.pagoMes).toBe(0);
    expect(s.aReceber).toBe(500);
    expect(s.aPagar).toBe(500);
    expect(s.pagarAtrasado).toBe(200);
    expect(s.saldoPrevisto).toBe(0);
  });
});

describe("monthlyProjection", () => {
  it("shows present and future months, with overdue bills counted in the current month", () => {
    const points = monthlyProjection(entries, today, 1, 1);
    expect(points.map((p) => p.month)).toEqual(["2026-11", "2026-12", "2027-01"]);
    expect(points[0]).toMatchObject({ receitas: 0, despesas: 400, saldo: -400 });
    expect(points[1]).toMatchObject({ receitas: 1000, despesas: 500, saldo: 500, future: false });
    expect(points[2]).toMatchObject({ receitas: 500, despesas: 0, acumulado: 600, future: true });
  });
});
