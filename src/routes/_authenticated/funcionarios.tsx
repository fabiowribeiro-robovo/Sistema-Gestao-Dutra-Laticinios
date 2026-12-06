import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import type { Field } from "@/components/EntityDialog";
import { AddButton, PageHeader, ResourceTable, RouteError, type Column } from "@/components/ResourcePage";
import { Badge } from "@/components/ui/badge";
import { rowsQuery, type Row } from "@/lib/db";
import { formatDate, formatMoney } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/funcionarios")({
  head: () => ({
    meta: [
      { title: "Funcionários — Dutra Laticínios" },
      { name: "description", content: "Cadastro completo da equipe do laticínio." },
      { property: "og:title", content: "Funcionários — Dutra Laticínios" },
      { property: "og:description", content: "Cadastro completo da equipe do laticínio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(rowsQuery("employees"));
  },
  errorComponent: RouteError,
  notFoundComponent: RouteError,
  component: EmployeesPage,
});

const fields: Field[] = [
  { name: "name", label: "Nome completo", required: true, wide: true },
  { name: "cpf", label: "CPF" },
  { name: "rg", label: "RG" },
  { name: "birth_date", label: "Data de nascimento", type: "date", nullable: true },
  { name: "phone", label: "Telefone" },
  { name: "email", label: "E-mail" },
  { name: "emergency_contact", label: "Contato de emergência" },
  { name: "address", label: "Endereço", wide: true },
  { name: "job_title", label: "Cargo" },
  { name: "department", label: "Setor" },
  { name: "admission_date", label: "Data de admissão", type: "date", nullable: true },
  { name: "salary", label: "Salário (R$)", type: "number" },
  { name: "ctps", label: "Carteira de trabalho (CTPS)" },
  { name: "pis", label: "PIS/PASEP" },
  { name: "cnh", label: "CNH (número e categoria)" },
  { name: "bank_info", label: "Dados bancários ou Pix" },
  { name: "active", label: "Funcionário ativo", type: "checkbox" },
  { name: "notes", label: "Observações", type: "textarea" },
];

const columns: Column<Row<"employees">>[] = [
  {
    header: "Funcionário",
    cell: (e) => (
      <div>
        <p className="font-medium">{e.name}</p>
        <p className="text-xs text-muted-foreground">{e.cpf || "CPF não informado"}</p>
      </div>
    ),
  },
  { header: "Cargo", cell: (e) => [e.job_title, e.department].filter(Boolean).join(" · ") || "—" },
  { header: "Telefone", cell: (e) => e.phone || "—" },
  { header: "Admissão", cell: (e) => formatDate(e.admission_date) },
  { header: "Salário", cell: (e) => formatMoney(e.salary) },
  {
    header: "Situação",
    cell: (e) => (e.active ? <Badge variant="secondary">Ativo</Badge> : <Badge variant="outline">Desligado</Badge>),
  },
];

function EmployeesPage() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <PageHeader title="Funcionários" description="Dados pessoais, documentos, cargo e salário de cada pessoa da equipe.">
        <AddButton label="Novo funcionário" onClick={() => setOpen(true)} />
      </PageHeader>
      <ResourceTable
        table="employees"
        columns={columns}
        fields={fields}
        itemName="funcionário"
        emptyText="Nenhum funcionário cadastrado ainda. Clique em “Novo funcionário” para começar."
        defaults={{ active: true }}
        dialogOpen={open}
        onDialogOpenChange={setOpen}
      />
    </>
  );
}
