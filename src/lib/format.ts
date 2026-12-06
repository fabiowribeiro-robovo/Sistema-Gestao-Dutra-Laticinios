const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const qty = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 3 });

export const formatMoney = (value: number | null | undefined) => brl.format(Number(value ?? 0));
export const formatQty = (value: number | null | undefined) => qty.format(Number(value ?? 0));

/** "2026-12-06" -> "06/12/2026" without timezone shifts. */
export function formatDate(iso: string | null | undefined) {
  if (!iso) return "—";
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d ?? ""}/${m ?? ""}/${y ?? ""}`;
}

export function todayIso(now: Date = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Adds days to an ISO date string. */
export function addDays(iso: string, days: number) {
  const [y, m, d] = iso.split("-").map(Number);
  return todayIso(new Date(y ?? 1970, (m ?? 1) - 1, (d ?? 1) + days));
}
