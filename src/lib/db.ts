import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type TableName = keyof Database["public"]["Tables"];
export type Row<T extends TableName> = Database["public"]["Tables"][T]["Row"];

// The table name is only known at runtime here, so the typed builder is pinned to one
// table and results are cast back to the caller's row type.
const from = (table: TableName) => supabase.from(table as "products");

const ORDER: Record<TableName, { column: string; ascending: boolean }> = {
  products: { column: "name", ascending: true },
  customers: { column: "name", ascending: true },
  employees: { column: "name", ascending: true },
  vehicles: { column: "plate", ascending: true },
  sales: { column: "sale_date", ascending: false },
  trips: { column: "trip_date", ascending: false },
  stock_movements: { column: "created_at", ascending: false },
  financial_entries: { column: "due_date", ascending: true },
};

export function rowsQuery<T extends TableName>(table: T) {
  return queryOptions({
    queryKey: [table],
    queryFn: async () => {
      const order = ORDER[table];
      const { data, error } = await from(table)
        .select("*")
        .order(order.column, { ascending: order.ascending })
        .order("created_at", { ascending: false })
        .limit(1000);
      if (error) throw error;
      return (data ?? []) as unknown as Row<T>[];
    },
  });
}

export async function insertRow(table: TableName, values: Record<string, unknown>) {
  const { error } = await from(table).insert(values as never);
  if (error) throw error;
}

export async function insertRows(table: TableName, values: Record<string, unknown>[]) {
  const { data, error } = await from(table)
    .insert(values as never)
    .select("id");
  if (error) throw error;
  return (data ?? []).map((r) => r.id);
}

export async function updateRow(table: TableName, id: string, values: Record<string, unknown>) {
  const { error } = await from(table)
    .update(values as never)
    .eq("id", id);
  if (error) throw error;
}

export async function deleteRow(table: TableName, id: string) {
  const { error } = await from(table).delete().eq("id", id);
  if (error) throw error;
}
