# 0001 — Use Semantic Theme Tokens and next-themes

## Status

Accepted

## Date

2026-12-20

## Context

CatatKas uses shadcn/ui components styled through Tailwind CSS and CSS variables in `app/globals.css`. The stylesheet already defines semantic tokens for light and dark appearances, and `next-themes` is already a project dependency. The root layout does not yet install a theme provider, so the token definitions do not provide users with a consistent theme selection and persistence mechanism.

The shadcn/ui theming guidance recommends semantic CSS variables for shared roles such as background, foreground, card, primary, muted, border, and chart colors. Its Next.js dark mode guidance uses `next-themes` with a class on the root element, system preference support, and `suppressHydrationWarning` on `<html>`.

## Decision

CatatKas will use semantic shadcn CSS variables as the source of truth for theme-dependent colors. Components should use semantic utilities such as `bg-background`, `text-foreground`, `bg-card`, `text-muted-foreground`, and `border-border` instead of fixed surface and text colors. Any additional theme-dependent color role must have values for both light and dark modes.

The light and dark token values will remain in `app/globals.css`. The application will use the existing `next-themes` dependency with class-based theme selection, system preference support, and a user-selectable light, dark, or system preference. The root layout will use `suppressHydrationWarning` on `<html>` for the theme class applied before hydration.

## Consequences

- Shared UI can adapt to the selected appearance by consuming semantic tokens.
- Users can follow their operating system preference or select light or dark appearance.
- New theme-dependent colors must be defined for both modes and used through semantic utilities.
- Components that use fixed colors may need updates to render consistently in both modes.

## References

- [shadcn/ui Theming](https://ui.shadcn.com/docs/theming)
- [shadcn/ui Dark Mode for Next.js](https://ui.shadcn.com/docs/dark-mode/next)
