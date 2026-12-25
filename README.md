# CatatKas

CatatKas is a personal debt and receivables tracker with an Indonesian and English interface. It helps you keep a record of who owes money, what you owe, repayments, outstanding balances, and due dates.

## Features

- Sign in with Supabase Auth.
- Manage people involved in transactions, including search and optional phone numbers.
- Manage your display name on the profile page.
- Create one or multiple debt and receivable records with transaction dates, due dates, and notes.
- Edit record details and delete records with confirmation. Fully paid amounts are locked, and other amounts must cover existing payments.
- Search and filter records by transaction type and payment status.
- Record one or multiple repayments, review payment history, and delete payments with confirmation.
- Export filtered records and their payments to an Excel workbook using the export dialog.
- Bulk entry saves valid entries independently and leaves failed entries available for correction. Deleted records and payments remain stored for traceability and are excluded from normal totals.
- See [ADR 0005](docs/decisions/0005-record-lifecycle-bulk-entry-and-export.md) for lifecycle and export decisions.
- View remaining balances, repayment progress, upcoming or overdue items, and recent activity on the dashboard.
- Filter dashboard records by all time, the last seven days, the current month, or the current year.

Use the language selector in the header to switch between Bahasa Indonesia and English. URLs include `/id` or `/en`. Indonesian is the default. Amounts remain in IDR and user-entered text remains unchanged. See [ADR 0004](docs/decisions/0004-use-next-intl-for-localization.md) for the architecture. Record status is derived from the total of its payments: a record is marked **Lunas** when payments meet its original amount, and **Belum Lunas** while a balance remains.

## Tech stack

- Next.js 16 (App Router) and React 19
- TypeScript
- Supabase Auth and PostgreSQL
- Tailwind CSS and shadcn/ui
- Recharts
- next-intl
- Zod
- pnpm

## Requirements

- Node.js compatible with Next.js 16
- pnpm 12 (the repository pins `pnpm@12.30.1`)
- A Supabase project

## Local development

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Create `.env.local` in the project root and add your Supabase project URL and publishable key:

   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
   ```

   Find these values in your Supabase project’s API settings. Keep credentials out of source control; `.env.local` is ignored by Git.

3. Apply the SQL migrations in `supabase/migrations/` to the Supabase project, in timestamp order. They create the application schema and row-level security policies, add payment safeguards, enforce per-user uniqueness for non-null phone numbers, and add record and payment soft deletion. You can use the Supabase CLI or the SQL Editor. The app expects these migrations to be applied before using the database-backed features.

4. Create a user in Supabase Authentication, then start the development server:

   ```bash
   pnpm dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) and sign in with the Supabase user you created.

## Available commands

| Command             | Description                                       |
| ------------------- | ------------------------------------------------- |
| `pnpm dev`          | Start the Next.js development server.             |
| `pnpm build`        | Build the production app.                         |
| `pnpm start`        | Serve a production build.                         |
| `pnpm lint`         | Run ESLint.                                       |
| `pnpm i18n:check`   | Check locale catalog keys and message formatting. |
| `pnpm typecheck`    | Run TypeScript checks without emitting files.     |
| `pnpm format`       | Format files with Prettier.                       |
| `pnpm format:check` | Check formatting with Prettier.                   |

## Project structure

```text
app/                 Pages, route handlers, and server actions
  [locale]/          Localized pages and layout
  login/             Sign-in action
  people/            People actions
  records/           Record and payment actions
i18n/                Locale routing, navigation, and request configuration
messages/            Indonesian and English message catalogs
components/          Dashboard, layout, people, records, and UI components
lib/
  repositories/      Supabase data access
  supabase/          Browser, server, and request proxy clients
  validations/       Zod schemas
supabase/
  migrations/        Database schema, security, and constraints
proxy.ts             Authentication-aware request proxy
```

## Data and security

The database uses three main tables:

- `people` stores a user’s contacts.
- `records` stores debt or receivable transactions linked to a person.
- `payments` stores repayments linked to a record.

Row-level security policies scope data to the authenticated user. Ownership-aware foreign keys protect relationships between people, records, and payments. A partial unique index allows a user to reuse a missing phone number while preventing duplicate non-null phone numbers for that user.

Payments are created through the `public.create_payment` PostgreSQL function, which checks authentication, locks the relevant record, and rejects amounts greater than the remaining balance. The application calls this RPC rather than inserting payments directly. The database permits payment deletion under its policies, but the application does not currently provide a payment-deletion interface.

## Current scope

The implemented app supports authentication, people management, debt and receivable records, payment tracking, record search and filters, and a data-backed dashboard. Editing and deleting records, payment management beyond adding repayments, exports, and reporting are not currently part of the implemented UI.

## Deployment

Cloudflare production uses vinext on Workers. vinext is currently in beta. GitHub Actions runs CI on pushes and pull requests, then deploys stable published GitHub Releases to Cloudflare. See [ADR 0003](docs/decisions/0003-use-github-actions-for-ci-and-release-deployments.md) for the workflow decision.

The production Worker is deployed in the YudaWorks Cloudflare account. Its custom domain is managed in the Cloudflare dashboard, separately from the Worker source configuration.

```bash
pnpm dev:vinext
pnpm build:vinext
pnpm preview:cloudflare
pnpm deploy:cloudflare
```

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in the build environment; vinext embeds `NEXT_PUBLIC_*` values at build time. The values are public client configuration, but should still be configured per environment. Do not commit production credentials. Keep the existing Supabase project and apply its migrations as described above. Because the app uses `revalidatePath`, the Worker uses a self-contained Workers Response Store for persistent cache support.

Authenticate with `pnpm dlx cf auth login` before deploying. The Worker name is configured in `cloudflare.config.ts`.

For GitHub Actions, add these repository settings under **Settings → Secrets and variables → Actions**:

- Secret `CLOUDFLARE_API_TOKEN`: a Cloudflare API token scoped to the YudaWorks account and `yudaworks.com` zone. The Edit Cloudflare Workers template includes the Worker script and route permissions used for deployment.
- Secret `CLOUDFLARE_ACCOUNT_ID`: the YudaWorks Cloudflare account ID used by the deployment CLI.
- Variables `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: the public Supabase project settings required at build time.

To deploy, create a GitHub Release and publish it. Published prereleases are skipped; publishing a stable release triggers production deployment. Keep `pnpm preview:cloudflare` for manual preview deployments. See [ADR 0002](docs/decisions/0002-deploy-nextjs-with-vinext-on-cloudflare-workers.md) for the platform decision and trade-offs.
