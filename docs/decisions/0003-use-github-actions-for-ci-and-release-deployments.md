# 0003 — Use GitHub Actions for CI and release deployments

## Status

Accepted

## Date

2026-12-20

## Context

CatatKas is deployed to Cloudflare Workers and its source is hosted in GitHub. Changes need repeatable validation before merge, and production deployments should happen at an intentional release point rather than on every push.

## Decision

Use GitHub Actions to run lint, Next.js route type generation, TypeScript checks, and the vinext Cloudflare build on branch pushes and pull requests. Tag pushes do not trigger CI. Deploy production from a published, non-prerelease GitHub Release. The release workflow repeats lint and type checks before deployment.

Store the Cloudflare API token and account ID as GitHub Actions repository secrets. Store the public Supabase URL and publishable key as repository Actions variables. The account ID selects the deployment account; vinext embeds `NEXT_PUBLIC_*` values at build time. Limit the API token to the YudaWorks account with Worker deployment permissions. Custom domain changes are managed in the Cloudflare dashboard, not by release deployments.

## Consequences

- Pull requests and pushes get consistent build and type validation without Cloudflare credentials.
- Stable published releases deploy to the Cloudflare Worker; prereleases do not deploy to production.
- A release workflow requires the documented GitHub variables and API token to be configured before it can deploy.
- The deployment remains reproducible from a release tag and the committed pnpm lockfile.

## References

- [GitHub Actions workflow syntax](https://docs.github.com/actions/using-workflows/workflow-syntax-for-github-actions)
- [Cloudflare API token templates](https://developers.cloudflare.com/fundamentals/api/reference/template/)
- [Cloudflare Workers deployment permissions](https://developers.cloudflare.com/workers/authorization/workers/)
