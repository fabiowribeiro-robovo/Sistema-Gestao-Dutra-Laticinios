import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";

import { PageHeader, Panel } from "@/components/ResourcePage";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/notas-fiscais")({
  head: () => ({
    meta: [
      { title: "Nota fiscal em Minas Gerais — Dutra Laticínios" },
      { name: "description", content: "Atalhos para emitir nota fiscal nos portais da Secretaria de Fazenda de Minas Gerais." },
      { property: "og:title", content: "Nota fiscal em Minas Gerais — Dutra Laticínios" },
      { property: "og:description", content: "Atalhos para emitir nota fiscal nos portais da Secretaria de Fazenda de Minas Gerais." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: InvoicesPage,
});

const LINKS = [
  {
    title: "Portal da NF-e de Minas Gerais",
    text: "Página da Secretaria de Fazenda de MG para a Nota Fiscal Eletrônica: emissor, consulta e orientações.",
    href: "https://portalsped.fazenda.mg.gov.br/spedmg/nfe/",
    button: "Abrir portal da NF-e",
  },
  {
    title: "SIARE — Nota Fiscal Avulsa",
    text: "Sistema da Fazenda de MG usado para emitir a Nota Fiscal Avulsa eletrônica (NFA-e), comum para produtor rural.",
    href: "https://www2.fazenda.mg.gov.br/sol/",
    button: "Abrir o SIARE",
  },
  {
    title: "NFC-e — venda ao consumidor",
    text: "Página da Nota Fiscal de Consumidor Eletrônica de MG, para vendas no balcão.",
    href: "https://portalsped.fazenda.mg.gov.br/spedmg/nfce/",
    button: "Abrir portal da NFC-e",
  },
];

function InvoicesPage() {
  return (
    <>
      <PageHeader
        title="Nota fiscal em Minas Gerais"
        description="A emissão é feita nos portais oficiais da Secretaria de Fazenda. Escolha o tipo de nota."
      />
      <div className="grid gap-4 md:grid-cols-3">
        {LINKS.map((l) => (
          <Panel key={l.href} className="flex flex-col p-6">
            <h2 className="text-xl font-semibold">{l.title}</h2>
            <p className="mt-2 flex-1 text-sm text-muted-foreground">{l.text}</p>
            <Button asChild className="mt-5">
              <a href={l.href} target="_blank" rel="noopener noreferrer">
                {l.button}
                <ExternalLink />
              </a>
            </Button>
          </Panel>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted-foreground">
        Os portais abrem em outra aba e pedem o certificado digital ou o acesso da empresa. Tenha em mãos os dados da venda, que ficam na tela de Vendas.
      </p>
    </>
  );
}
