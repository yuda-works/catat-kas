# 0002 — Deploy Next.js with vinext on Cloudflare Workers

## Status

Accepted; deployed to the YudaWorks Cloudflare account. Custom domains are managed in the Cloudflare dashboard.

## Date

2026-12-20

## Context

CatatKas is a Next.js 16 App Router application that uses server-rendered pages, server actions, and `proxy.ts` for Supabase session refresh. A static export cannot run these request-time features. The existing Vercel project cannot accept the environment configuration needed for the app, so a deployable alternative is needed.

Cloudflare recommends vinext for new Next.js applications on Workers. Its documented feature set includes App Router, server actions, and proxy routes, which this application uses. vinext is in beta, so compatibility needs validation on a preview before moving production traffic. OpenNext is an alternative, but Cloudflare positions it for maintaining existing OpenNext applications or handling vinext compatibility gaps. The vinext compatibility check reports no blocking issues but flags incomplete `cacheComponents` support and ignored custom Turbopack loader rules. The latter is replaced by a Tailwind PostCSS config for the Cloudflare build.

## Decision

Use vinext with Cloudflare Workers as the trial deployment path. Keep the existing Next.js development and build scripts, and add dedicated vinext scripts so the current workflow remains available during evaluation.

Provide the two public Supabase variables at build time because vinext embeds `NEXT_PUBLIC_*` values in the client bundle. Use a self-contained Workers Response Store for persistent cache support required by `revalidatePath`. Continue using the existing Supabase project and its row-level security policies; this migration changes the application host, not persistence or authentication architecture.

Do not switch production traffic until a Cloudflare preview validates authentication, session refresh, server actions, and database-backed routes.

## Consequences

- Cloudflare Workers can host the app's dynamic Next.js behavior, unlike a static Pages export.
- vinext beta compatibility is an operational risk; platform-specific behavior must be checked in preview and revisited if the project encounters unsupported features.
- The application has separate commands for standard Next.js development and Cloudflare builds/deployments.
- Supabase remains the system of record, and its existing access controls continue to apply.
- A production domain cutover requires Cloudflare account access and a successful preview deployment.

## References

- [Cloudflare Workers Next.js guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/)
- [Cloudflare Vercel to Workers migration guide](https://developers.cloudflare.com/workers/migrations/migrate-to-cloudflare/nextjs/)
