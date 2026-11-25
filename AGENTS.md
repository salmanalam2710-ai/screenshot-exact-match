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

## Project rules (Profitly)

- All marketplace/product data goes through the `ResearchRepository` interface in `src/lib/research/`; UI never imports demo data for research results directly. Why: live providers must replace the demo repository without UI rewrites.
- Financial maths lives only in pure functions (`src/lib/profit.ts`, `src/lib/inventory.ts`, `src/lib/recommendation.ts`) with tests beside them. Why: calculations must be trustworthy and verifiable.
- Marketplace fee presets live in `src/lib/fees.ts`, are editable in the UI and labelled as unverified until a dated source is recorded. Why: fees change and differ by seller type.
- Phase 1 persistence is device-local via `src/lib/store.ts` (single localStorage key, `useSyncExternalStore`); selectors must return stable slices, derive in `useMemo`. Why: no accounts yet; one key eases migration to the cloud database.
- Any client-side scan/watchlist limit is a preview only; real enforcement must be server-side. Why: frontend counters can be bypassed.
- Camera barcode scanning uses native `BarcodeDetector` with the `barcode-detector` ponyfill loaded dynamically from the scan screen only. Why: keeps WASM out of SSR and other routes.
- Live eBay data uses the Browse API with an app token minted server-side in `src/lib/research/ebay.server.ts` (keys from secrets, `-SBX-` Client IDs route to sandbox), exposed via `ebay.functions.ts` and `ResearchRepository.searchMarketplace`. Why: keys stay server-only and the UI stays provider-agnostic.
- Photo recognition sends a shrunk photo to a server function (`photo-id.functions.ts` → `photo-id.server.ts`, Lovable AI Gateway SDK); parsing/validation are pure in `photo-id.ts` with tests. Why: keeps AI keys server-only and results verifiable.
