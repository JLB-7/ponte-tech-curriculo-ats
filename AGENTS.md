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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Match analysis and the ATS resume builder are pure, deterministic functions in `src/lib/ats.ts` over the dictionary in `src/lib/skills.ts`; never call AI for them. Why: the owner requires a transparent, explainable rule.
- AI is used only through server functions in `src/lib/ia.functions.ts` (helper in `ia.server.ts`), returning a typed `{ ok }` result so the UI can fall back without breaking. Why: AI failure must never block the app.
- No database or auth; user text persists only in `localStorage` via `src/lib/storage.ts`. Why: explicit product scope.
- PDF export is text-only jsPDF in `src/lib/pdf.ts` (single column, no images or tables). Why: ATS readability.
