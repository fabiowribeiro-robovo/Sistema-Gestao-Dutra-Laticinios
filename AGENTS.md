<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- All UI copy is in Brazilian Portuguese; code identifiers stay in English. Why: the app's users are Brazilian.
- Signed-in pages live under `src/routes/_authenticated/` and read/write through the browser Supabase client with RLS (`src/lib/db.ts`); every table is owner-scoped by `user_id = auth.uid()`. Why: no server-side privileges are needed.
- Cross-table effects (stock changes, receivable created by a sale, vehicle km) run in database triggers, never in client code. Why: keeps them atomic.
- Cadastro screens are built from `ResourceTable` + `EntityDialog` field configs (`src/components/`). Why: one consistent form/table behaviour.
- Money/date maths for the dashboard lives in `src/lib/finance.ts` as pure functions with tests in `src/test/`. Why: the projection rules are business rules.
