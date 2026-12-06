# Dutra Laticínios — Sistema de gestão

Sistema simples de gestão para um pequeno laticínio, com cadastros, controle de estoque, frota, financeiro e um painel para planejamento.

> **Aviso:** este é um projeto **fictício**, criado para uma avaliação de capacidade. A empresa "Dutra Laticínios", os clientes, funcionários, veículos, documentos (CPF, CNPJ, placas) e valores que aparecem no sistema são inventados e não correspondem a pessoas ou empresas reais.

## O que o sistema faz

- **Painel** — receitas e despesas dos dois meses anteriores, do mês atual e a projeção dos cinco meses seguintes, para apoiar o planejamento.
- **Produtos e estoque** — cadastro de produtos com preço, custo, quantidade em estoque e estoque mínimo, com aviso de estoque baixo.
- **Clientes** — cadastro de clientes com o histórico das últimas compras.
- **Vendas** — registro de vendas; cada venda baixa o estoque e, quando é a prazo, gera a conta a receber.
- **Funcionários** — cadastro completo (dados pessoais, cargo, setor, admissão, salário, CNH).
- **Frota e viagens** — cadastro dos veículos, vencimentos de licenciamento e seguro, e registro de cada viagem com quilometragem e custos.
- **Financeiro** — contas a pagar e a receber, com vencimento e data de pagamento ou recebimento.
- **Nota fiscal (MG)** — atalhos para os portais oficiais da Secretaria de Fazenda de Minas Gerais (NF-e, NFA-e pelo SIARE e NFC-e). O sistema não emite notas; ele apenas leva ao portal certo.

Cada conta enxerga somente os próprios dados.

## Dados de exemplo

Depois de entrar, o painel mostra o botão **"Carregar dados de exemplo"**, que preenche a conta com produtos, clientes, vendas, funcionários, veículos, viagens e lançamentos financeiros fictícios, para que todas as telas possam ser vistas em uso.

## Como executar

Pré-requisito: [Node.js](https://nodejs.org) 20 ou mais recente (com npm).

```sh
git clone <endereço-deste-repositório>
cd <pasta-do-repositório>
npm install
npm run dev
```

Abra no navegador o endereço que aparecer no terminal.

### Primeiro acesso

1. Na tela de entrada, crie uma conta com e-mail e senha.
2. Confirme o cadastro pelo link enviado ao seu e-mail.
3. Entre e, no painel, clique em **"Carregar dados de exemplo"**.

### Banco de dados

Os dados ficam em um banco hospedado no Lovable Cloud. O arquivo `.env`, na raiz do projeto, guarda o endereço e a chave pública desse banco:

```
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
VITE_SUPABASE_PROJECT_ID=
SUPABASE_URL=
SUPABASE_PUBLISHABLE_KEY=
SUPABASE_PROJECT_ID=
```

O arquivo já acompanha o repositório. Essas chaves são públicas por natureza: a proteção dos dados é feita pelas regras de acesso do próprio banco, que liberam para cada conta apenas os registros dela.

## Outros comandos

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Inicia o sistema em modo de desenvolvimento |
| `npm run build` | Gera a versão de produção |
| `npm test` | Executa os testes automatizados |
| `npm run lint` | Verifica o padrão do código |

## Tecnologias

- TanStack Start (React 19) com TypeScript
- Tailwind CSS e componentes shadcn/ui
- Lovable Cloud (banco de dados e autenticação)
- Vitest para os testes

## Organização do código

- `src/routes/` — as telas; as que exigem login ficam em `src/routes/_authenticated/`
- `src/components/` — componentes reutilizados pelas telas de cadastro
- `src/lib/finance.ts` — regras de cálculo do painel (com testes em `src/test/`)
- `src/lib/demo.ts` — os dados de exemplo

---

Projeto criado com [Lovable](https://lovable.dev).
