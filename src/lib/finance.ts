export type FinanceEntry = {
  kind: string;
  amount: number;
  due_date: string;
  paid_at: string | null;
};

export type MonthPoint = {
  month: string; // yyyy-mm
  label: string; // "dez/26"
  receitas: number;
  despesas: number;
  saldo: number;
  acumulado: number;
  future: boolean;
};

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

export function shiftMonth(month: string, delta: number) {
  const [y, m] = month.split("-").map(Number);
  const date = new Date(y ?? 1970, (m ?? 1) - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function monthLabel(month: string) {
  const [y, m] = month.split("-");
  return `${MONTHS[Number(m) - 1] ?? ""}/${(y ?? "").slice(2)}`;
}

export const isOverdue = (e: FinanceEntry, today: string) => !e.paid_at && e.due_date < today;

/**
 * Month an entry counts in: the month it was paid, or the month it is due.
 * An unpaid entry already past due counts in the current month, since that is
 * when the money is now expected to move.
 */
export function entryMonth(e: FinanceEntry, today: string) {
  if (e.paid_at) return e.paid_at.slice(0, 7);
  if (e.due_date < today) return today.slice(0, 7);
  return e.due_date.slice(0, 7);
}

/** Income and expenses per month, from `monthsBack` months ago to `monthsAhead` months ahead. */
export function monthlyProjection(
  entries: FinanceEntry[],
  today: string,
  monthsBack = 2,
  monthsAhead = 5,
): MonthPoint[] {
  const current = today.slice(0, 7);
  const points: MonthPoint[] = [];
  let acumulado = 0;
  for (let i = -monthsBack; i <= monthsAhead; i++) {
    const month = shiftMonth(current, i);
    let receitas = 0;
    let despesas = 0;
    for (const e of entries) {
      if (entryMonth(e, today) !== month) continue;
      if (e.kind === "receber") receitas += Number(e.amount);
      else despesas += Number(e.amount);
    }
    const saldo = receitas - despesas;
    acumulado += saldo;
    points.push({
      month,
      label: monthLabel(month),
      receitas,
      despesas,
      saldo,
      acumulado,
      future: month > current,
    });
  }
  return points;
}

export function financeSummary(entries: FinanceEntry[], today: string) {
  const current = today.slice(0, 7);
  const s = {
    recebidoMes: 0,
    pagoMes: 0,
    aReceber: 0,
    aPagar: 0,
    receberAtrasado: 0,
    pagarAtrasado: 0,
  };
  for (const e of entries) {
    const amount = Number(e.amount);
    const receber = e.kind === "receber";
    if (e.paid_at) {
      if (e.paid_at.slice(0, 7) === current) {
        if (receber) s.recebidoMes += amount;
        else s.pagoMes += amount;
      }
      continue;
    }
    if (receber) s.aReceber += amount;
    else s.aPagar += amount;
    if (e.due_date < today) {
      if (receber) s.receberAtrasado += amount;
      else s.pagarAtrasado += amount;
    }
  }
  return { ...s, saldoPrevisto: s.aReceber - s.aPagar };
}
