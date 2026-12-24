# 0004 — Use next-intl for localized routing and messages

## Status

Accepted

## Context

CatatKas originally shipped in Indonesian. Users need to switch between Indonesian and English throughout the app, including forms and validation feedback. The app already uses the App Router and a request proxy for session refresh. Operon demonstrates a centralized routing configuration, navigation wrappers, and JSON message catalogs.

## Decision

Use next-intl with the App Router. Define supported locales in `i18n/constants.ts` and routing in `i18n/routing.ts`. Use an explicit locale prefix for every page, with Indonesian as the default. The proxy negotiates unprefixed requests using next-intl and retains session refresh cookies. Existing unprefixed links redirect to a supported locale.

Load local JSON catalogs through `i18n/request.ts`. Use the navigation exports in `i18n/navigation.ts` for links and navigation so the locale persists. The root locale layout supplies the client provider and document language. Use `useTranslations` in components and `getTranslations` in asynchronous server code. Server actions localize validation and result messages through `i18n/action-state.ts`.

Keep transaction currency as IDR and database dates as date-only values. Format displayed amounts and dates for the selected locale. User-entered content remains unchanged.

## Consequences

Locale prefixes make language selection shareable and preserve it across navigation. Adding a language requires a catalog and registration in the locale list and request loader. Both catalogs must keep matching message keys. The proxy must continue forwarding session cookies alongside locale routing responses. No database migration is required.
