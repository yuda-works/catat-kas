<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

# CatatKas project guidance

For feature and architecture work, follow [the change implementation workflow](docs/process/change-implementation-flow.md). Update an ADR, this guidance, and the README when the change warrants it; the workflow explains when each applies.

## Product and domain

- CatatKas is an Indonesian-language personal debt and receivables tracker. Keep user-facing labels, validation messages, and errors in both Indonesian and English through next-intl. Use Indonesian terminology such as _pihak_, _catatan_, _pembayaran_, _Lunas_, and _Belum Lunas_.
- Records use `type: "debt" | "receivable"`. A record's outstanding balance and payment status are derived from `total_amount` minus its payments; do not add a separately maintained status or balance that can drift from payment data.
- Record and payment deletions retain rows using `deleted_at`. Exclude deleted rows from normal reads and totals. Record edits and payment changes must preserve the financial rules in [ADR 0005](docs/decisions/0005-record-lifecycle-bulk-entry-and-export.md).
- Amounts are stored and validated as positive integer IDR values. Preserve the existing date-only `YYYY-MM-DD` handling for transaction, due, and payment dates.
- The core entities are `people`, `records`, and `payments`. Preserve their ownership relationships and per-user data isolation.

## Application structure

- `app/` contains App Router pages, route handlers, and server actions. Keep server-side mutations in server actions and use the existing action-to-repository flow.
- `components/` contains feature UI grouped by dashboard, people, records, and layout, plus reusable primitives in `components/ui/`.
- `lib/validations/` contains Zod input schemas. Validate untrusted form/action input there before passing typed values to persistence code.
- `lib/repositories/` contains server-only Supabase reads and writes. Keep database access out of client components; use the existing `createClient` from `lib/supabase/server.ts` for server work and `lib/supabase/client.ts` only where browser access is needed.
- `lib/database.types.ts` is the generated Supabase database typing source. Keep queries and schema changes aligned with it.
- `proxy.ts` and `lib/supabase/proxy.ts` handle request/session refresh behavior. Preserve the established Supabase SSR cookie flow when changing authentication.

## Data and security rules

- Treat Supabase row-level security as a required security boundary. New tables and policies must scope reads and writes to the authenticated owner, and relationships must not allow cross-user references.
- Keep schema and policy changes in ordered SQL migrations under `supabase/migrations/`; update `lib/database.types.ts` and relevant documentation when the schema changes. Do not rely on a local database-only change.
- Payments must be created through the `public.create_payment` RPC using the repository in `lib/repositories/payments.ts`. The database function locks the record and rejects overpayments; do not replace it with a direct client insert or move the balance check solely into the UI.
- Avoid exposing service-role credentials or other private Supabase keys to browser code. The app's public environment variables are `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- Handle database errors in the repository/action boundary and return the existing user-facing Indonesian messages rather than leaking raw internals into UI.

## UI and code conventions

- Use the existing Next.js App Router and React Server Component defaults. Add `"use client"` only for components that need browser state, events, or browser APIs.
- Use the existing Tailwind CSS and shadcn/ui components, `cn` utility, Lucide icons, and Recharts patterns before introducing another UI dependency.
- Use the `@/` alias for imports. ESLint enforces sorted imports, TypeScript correctness, double quotes, and no semicolons; Prettier is configured to match and applies Tailwind class sorting.
- Keep forms aligned with their Zod schemas and server action validation. Preserve accessible labels, keyboard behavior, and clear loading/error feedback when changing interactive UI.

## Working commands

Use pnpm (the repository pins `pnpm@12.30.1`):

```bash
pnpm dev
pnpm lint
pnpm typecheck
pnpm build
pnpm format:check
```

Run the checks relevant to the files changed. There is currently no dedicated test script in `package.json`.
