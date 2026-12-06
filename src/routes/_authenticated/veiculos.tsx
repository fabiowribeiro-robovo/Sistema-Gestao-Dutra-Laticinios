import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import type { Field } from "@/components/EntityDialog";
import { AddButton, PageHeader, ResourceTable, RouteError, type Column } from "@/components/ResourcePage";
import { Badge } from "@/components/ui/badge";
import { rowsQuery, type Row } from "@/lib/db";
import { addDays, formatDate, formatMoney, formatQty, todayIso } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/veiculos")({
  head: () => ({
    meta: [
      { title: "Frota e viagens — Dutra Laticínios" },
      { name: "description", content: "Cadastro dos veículos da frota e registro de viagens." },
      { property: "og:title", content: "Frota e viagens — Dutra Laticínios" },
      { property: "og:description", content: "Cadastro dos veículos da frota e registro de viagens." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(rowsQuery("vehicles"));
    await context.queryClient.ensureQueryData(rowsQuery("trips"));
    await context.queryClient.ensureQueryData(rowsQuery("employees"));
  },
  errorComponent: RouteError,
  notFoundComponent: RouteError,
  component: FleetPage,
});

const vehicleFields: Field[] = [
  { name: "plate", label: "Placa", required: true, placeholder: "ABC1D23" },
  { name: "vehicle_type", label: "Tipo", placeholder: "Ex.: Caminhão refrigerado" },
  { name: "brand", label: "Marca" },
  { name: "model", label: "Modelo" },
  { name: "year", label: "Ano", type: "number", step: "1", nullable: true },
  { name: "renavam", label: "Renavam" },
  { name: "current_km", label: "Quilometragem atual", type: "number", step: "0.1" },
  { name: "licensing_due", label: "Vencimento do licenciamento", type: "date", nullable: true },
  { name: "insurance_due", label: "Vencimento do seguro", type: "date", nullable: true },
  { name: "active", label: "Veículo em uso", type: "checkbox" },
  { name: "notes", label: "Observações", type: "textarea" },
];

function FleetPage() {
  const [vehicleOpen, setVehicleOpen] = useState(false);
  const [tripOpen, setTripOpen] = useState(false);
  const { data: vehicles } = useSuspenseQuery(rowsQuery("vehicles"));
  const { data: employees } = useSuspenseQuery(rowsQuery("employees"));
  const vehicleNames = new Map(vehicles.map((v) => [v.id, `${v.plate} · ${v.model}`]));
  const employeeNames = new Map(employees.map((e) => [e.id, e.name]));
  const soon = addDays(todayIso(), 30);

  const vehicleColumns: Column<Row<"vehicles">>[] = [
    {
      header: "Veículo",
      cell: (v) => (
        <div>
          <p className="font-medium">{v.plate}</p>
          <p className="text-xs text-muted-foreground">{[v.brand, v.model, v.year].filter(Boolean).join(" ") || "—"}</p>
        </div>
      ),
    },
    { header: "Tipo", cell: (v) => v.vehicle_type || "—" },
    { header: "Km atual", cell: (v) => `${formatQty(v.current_km)} km` },
    {
      header: "Licenciamento",
      cell: (v) => (
        <div className="flex items-center gap-2">
          {formatDate(v.licensing_due)}
          {v.licensing_due && v.licensing_due <= soon && <Badge variant="destructive">Vence em breve</Badge>}
        </div>
      ),
    },
    {
      header: "Situação",
      cell: (v) => (v.active ? <Badge variant="secondary">Em uso</Badge> : <Badge variant="outline">Parado</Badge>),
    },
  ];

  const tripFields: Field[] = [
    {
      name: "vehicle_id",
      label: "Veículo",
      type: "select",
      required: true,
      options: vehicles.map((v) => ({ value: v.id, label: `${v.plate} · ${v.model}` })),
    },
    {
      name: "employee_id",
      label: "Motorista",
      type: "select",
      nullable: true,
      options: employees.filter((e) => e.active).map((e) => ({ value: e.id, label: e.name })),
    },
    { name: "trip_date", label: "Data", type: "date", required: true },
    { name: "origin", label: "Origem" },
    { name: "destination", label: "Destino", required: true },
    { name: "km_start", label: "Km na saída", type: "number", step: "0.1", nullable: true },
    { name: "km_end", label: "Km na chegada", type: "number", step: "0.1", nullable: true },
    { name: "fuel_cost", label: "Combustível (R$)", type: "number" },
    { name: "other_costs", label: "Outros custos (R$)", type: "number" },
    { name: "notes", label: "Observações", type: "textarea" },
  ];

  const tripColumns: Column<Row<"trips">>[] = [
    { header: "Data", cell: (t) => formatDate(t.trip_date) },
    { header: "Veículo", cell: (t) => vehicleNames.get(t.vehicle_id) ?? "—" },
    { header: "Motorista", cell: (t) => (t.employee_id ? (employeeNames.get(t.employee_id) ?? "—") : "—") },
    { header: "Trajeto", cell: (t) => [t.origin, t.destination].filter(Boolean).join(" → ") },
    {
      header: "Km rodados",
      cell: (t) => (t.km_start != null && t.km_end != null ? `${formatQty(Number(t.km_end) - Number(t.km_start))} km` : "—"),
    },
    { header: "Custo", cell: (t) => formatMoney(Number(t.fuel_cost) + Number(t.other_costs)) },
  ];

  return (
    <>
      <PageHeader title="Frota e viagens" description="Veículos do laticínio e o registro de cada viagem.">
        <AddButton label="Novo veículo" onClick={() => setVehicleOpen(true)} />
      </PageHeader>
      <ResourceTable
        table="vehicles"
        columns={vehicleColumns}
        fields={vehicleFields}
        itemName="veículo"
        emptyText="Nenhum veículo cadastrado ainda. Clique em “Novo veículo” para começar."
        defaults={{ active: true }}
        dialogOpen={vehicleOpen}
        onDialogOpenChange={setVehicleOpen}
      />

      <div className="mt-10 mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Viagens</h2>
        <AddButton label="Registrar viagem" onClick={() => setTripOpen(true)} />
      </div>
      <ResourceTable
        table="trips"
        columns={tripColumns}
        fields={tripFields}
        itemName="viagem"
        emptyText={
          vehicles.length === 0
            ? "Cadastre um veículo antes de registrar a primeira viagem."
            : "Nenhuma viagem registrada ainda."
        }
        defaults={{ trip_date: todayIso(), origin: "Laticínio" }}
        dialogOpen={tripOpen}
        onDialogOpenChange={setTripOpen}
      />
    </>
  );
}
