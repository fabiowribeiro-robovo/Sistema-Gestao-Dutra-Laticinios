import { insertRows } from "@/lib/db";
import { addDays, todayIso } from "@/lib/format";

/** Fills an empty account with fictional sample records, started by a button on the dashboard. */
export async function loadDemoData() {
  const today = todayIso();
  const d = (days: number) => addDays(today, days);

  const [queijo, leite, manteiga, iogurte, doce] = await insertRows("products", [
    { name: "Queijo Minas Frescal 500 g", category: "Queijos", unit: "un", price: 24.9, cost: 14.5, stock_qty: 180, min_stock: 60 },
    { name: "Leite pasteurizado 1 L", category: "Leites", unit: "L", price: 5.8, cost: 3.6, stock_qty: 640, min_stock: 200 },
    { name: "Manteiga com sal 200 g", category: "Manteigas", unit: "un", price: 16.5, cost: 9.8, stock_qty: 45, min_stock: 40 },
    { name: "Iogurte natural 170 g", category: "Iogurtes", unit: "un", price: 4.2, cost: 2.3, stock_qty: 320, min_stock: 120 },
    { name: "Doce de leite 400 g", category: "Doces", unit: "un", price: 19.9, cost: 11.2, stock_qty: 30, min_stock: 50 },
  ]);

  const [mercado, padaria, emporio] = await insertRows("customers", [
    { name: "Supermercado Boa Vista", document: "12.345.678/0001-90", phone: "(31) 3555-0101", city: "Belo Horizonte", address: "Av. Amazonas, 1200" },
    { name: "Padaria Pão de Minas", document: "23.456.789/0001-12", phone: "(31) 3555-0202", city: "Contagem", address: "Rua das Acácias, 85" },
    { name: "Empório Serra Verde", document: "34.567.890/0001-34", phone: "(32) 3555-0303", city: "Juiz de Fora", address: "Rua Halfeld, 410" },
  ]);

  const [motorista] = await insertRows("employees", [
    { name: "José Carlos Pereira", cpf: "123.456.789-00", job_title: "Motorista", department: "Logística", phone: "(31) 99555-0111", admission_date: d(-900), salary: 2800, cnh: "01234567890 · D" },
    { name: "Maria Aparecida Souza", cpf: "234.567.890-11", job_title: "Queijeira", department: "Produção", phone: "(31) 99555-0122", admission_date: d(-1500), salary: 3200 },
    { name: "Ana Paula Dutra", cpf: "345.678.901-22", job_title: "Gerente administrativa", department: "Administração", phone: "(31) 99555-0133", admission_date: d(-2200), salary: 5400 },
  ]);

  const [caminhao, furgao] = await insertRows("vehicles", [
    { plate: "QXA4B21", brand: "Volkswagen", model: "Delivery 9.170", year: 2021, vehicle_type: "Caminhão refrigerado", current_km: 84200, licensing_due: d(20), insurance_due: d(150) },
    { plate: "RTM7C55", brand: "Fiat", model: "Fiorino", year: 2023, vehicle_type: "Furgão", current_km: 31500, licensing_due: d(210), insurance_due: d(90) },
  ]);

  await insertRows("trips", [
    { vehicle_id: caminhao, employee_id: motorista, trip_date: d(-6), origin: "Laticínio", destination: "Belo Horizonte", km_start: 84200, km_end: 84410, fuel_cost: 380, other_costs: 42 },
    { vehicle_id: furgao, employee_id: motorista, trip_date: d(-2), origin: "Laticínio", destination: "Contagem", km_start: 31500, km_end: 31590, fuel_cost: 95, other_costs: 0 },
  ]);

  const sale = (customer_id: unknown, product_id: unknown, product_name: string, quantity: number, unit_price: number, days: number, dueIn?: number) => ({
    customer_id,
    product_id,
    product_name,
    quantity,
    unit_price,
    sale_date: d(days),
    paid: dueIn === undefined,
    due_date: dueIn === undefined ? null : d(dueIn),
  });
  await insertRows("sales", [
    sale(mercado, queijo, "Queijo Minas Frescal 500 g", 120, 24.9, -40),
    sale(padaria, leite, "Leite pasteurizado 1 L", 400, 5.8, -32),
    sale(mercado, leite, "Leite pasteurizado 1 L", 600, 5.8, -12),
    sale(emporio, doce, "Doce de leite 400 g", 60, 19.9, -9),
    sale(padaria, manteiga, "Manteiga com sal 200 g", 50, 16.5, -5, -1),
    sale(mercado, queijo, "Queijo Minas Frescal 500 g", 150, 24.9, -3, 25),
    sale(emporio, iogurte, "Iogurte natural 170 g", 300, 4.2, -1, 40),
    sale(mercado, leite, "Leite pasteurizado 1 L", 500, 5.8, 0, 58),
  ]);

  const bill = (description: string, category: string, amount: number, dueIn: number, paid = false) => ({
    kind: "pagar",
    description,
    category,
    amount,
    due_date: d(dueIn),
    paid_at: paid ? d(dueIn) : null,
  });
  await insertRows("financial_entries", [
    bill("Leite cru — produtores da região", "Fornecedores", 5200, -35, true),
    bill("Folha de pagamento", "Folha", 11400, -30, true),
    bill("Leite cru — produtores da região", "Fornecedores", 5600, -4, true),
    bill("Energia elétrica", "Energia", 1850, -2),
    bill("Folha de pagamento", "Folha", 11400, 2),
    bill("Embalagens", "Insumos", 2300, 12),
    bill("Leite cru — produtores da região", "Fornecedores", 5800, 26),
    bill("Folha de pagamento", "Folha", 11400, 33),
    bill("Manutenção do caminhão", "Frota", 1900, 45),
    bill("Parcela do tanque de resfriamento", "Equipamentos", 3200, 60),
    { kind: "receber", description: "Contrato mensal — Supermercado Boa Vista", category: "Contratos", amount: 14500, due_date: d(34), paid_at: null, customer_id: mercado },
    { kind: "receber", description: "Contrato mensal — Supermercado Boa Vista", category: "Contratos", amount: 14500, due_date: d(64), paid_at: null, customer_id: mercado },
    { kind: "receber", description: "Venda de soro para ração", category: "Outras receitas", amount: 2100, due_date: d(95), paid_at: null },
  ]);
}
