# Change implementation flow

Use this workflow for product features, behavior changes, and architecture or data changes in CatatKas. Scale the work to the change: a small copy fix does not need the same discovery or documentation as a schema or authentication change.

## 1. Understand the change

- Describe the user problem or technical need and the expected behavior.
- Inspect the relevant pages, components, server actions, validation schemas, repositories, Supabase migrations, and existing guidance before choosing an implementation.
- Identify effects on the data model, access control, existing records, UI states, setup, and deployment. Call out assumptions that affect behavior.

## 2. Decide what to document

### Architecture decision records

Create an ADR when the work introduces or changes a decision that future contributors will need to understand, especially when there are meaningful alternatives or trade-offs. Examples include changing authentication or persistence, introducing a new architectural boundary, or changing how a core financial rule is enforced.

Do not create an ADR just to record an implementation detail or an ordinary feature that follows existing decisions. Put ADRs in `docs/decisions/`, number them sequentially, and record the context, decision, consequences, and status. If an earlier ADR is superseded, update its status and link the replacement rather than silently rewriting the historical decision.

### `AGENTS.md`

Update the root `AGENTS.md` when the change establishes or changes durable instructions that should guide future implementation work, such as a domain invariant, security requirement, architectural convention, or required workflow. Do not use it as a feature log or duplicate detailed process documentation; link to the relevant document instead.

### README and other documentation

Update `README.md` when setup, configuration, commands, deployment, or the documented user-facing capabilities change. Update the most relevant domain or process document for deeper explanations. Keep documentation consistent with the implemented behavior and migration requirements. If none of the documented material changes, no documentation edit is required beyond any applicable ADR or guidance update.

## 3. Implement the change

- Follow the repository's `AGENTS.md` guidance and existing app patterns. Read the relevant installed Next.js guide under `node_modules/next/dist/docs/` before changing Next.js code, as required by the generated Next.js instructions in `AGENTS.md`.
- For input and behavior changes, keep Zod validation, server actions, repositories, and UI aligned. Localize user-facing text and validation messages through next-intl.
- For database changes, add an ordered migration under `supabase/migrations/`. Include appropriate row-level security and ownership constraints, preserve existing data where relevant, and update `lib/database.types.ts` and application code to match.
- Keep financial invariants enforced at the database boundary where required. In particular, create payments through the `public.create_payment` RPC so concurrent overpayments are rejected by the database.
- Update or add UI states for success, validation errors, empty results, and loading where the change affects interactive flows. Preserve accessibility and per-user data isolation.

## 4. Update documentation

Make the documentation changes identified in step 2 as part of the same change. Explain user-visible behavior in the README, durable implementation rules in `AGENTS.md`, architectural decisions in ADRs, and detailed processes or domain behavior in the relevant `docs/` document.

## 5. Verify and review

- Run the checks relevant to the change, such as `pnpm lint`, `pnpm typecheck`, `pnpm build`, or `pnpm format:check`. This project currently has no dedicated test script; if tests are later added, run the relevant tests for behavior changes.
- For database work, review migration ordering, policies, constraints, RPC permissions, generated types, and compatibility with existing rows.
- Review the final diff for consistency across code, migrations, and documentation. Summarize what changed and which checks were run, including any remaining limitations.
