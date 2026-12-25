# 0006 — Responsive layout for tablet and phone

## Status

Accepted

## Context

CatatKas was initially designed primarily for desktop viewports, using multi-column tables, wide header navigation, and fixed viewport-height dialogs. On smaller screens—specifically phones (referenced against iPhone 16 Pro Max at `440 × 956` CSS px) and tablets (referenced against iPad Pro 13-inch at `1032 × 1376` portrait and `1376 × 1032` landscape)—wide tables cause horizontal overflow, top navigation crowds action controls on phones, and `vh`-based modal heights do not account for mobile browser chrome or home-indicator safe areas.

## Decision

Adopt a mobile-first responsive layout strategy using Tailwind CSS breakpoints aligned to the reference devices:

1. **Phone (`< 640px`, base / `< sm`, iPhone 16 Pro Max `440px`)**:
   - Consolidate primary section navigation (`Dasbor`, `Catatan`, `Pihak`) and secondary controls (language selector, theme selector, and profile link in a separated section below the navigation items) into a header hamburger menu (`sm:hidden`), leaving only the hamburger menu button, add-record button, and logout button in the phone header.
   - Replace wide data tables (`RecordsTable`, `PeopleTable`, and `RecordDetailContent` payment history) with stacked card lists below `md` (`768px`), preserving all actions, badges, progress indicators, and links without horizontal scrolling.
   - Stack dashboard summary cards, charts, period filters, and form action buttons vertically or in compact wrapped rows with `min-w-0` grid tracks so Recharts `ResponsiveContainer` never overflows.
   - Use `max-h-[90dvh]` on modal dialogs to accommodate dynamic mobile browser toolbars.

2. **Tablet (`768px–1279px`, `md` / `lg`, iPad Pro 13-inch `1032px` portrait & `1376px` landscape)**:
   - Keep primary navigation (`Dasbor`, `Catatan`, `Pihak`) and utility controls (`HeaderAddRecord`, `LanguageSelect`, `ThemeSelect`, profile, and logout) in the sticky top `AppHeader` from `sm` (`640px`) upward.
   - Render full tabular views from `md` (`768px`) upward, deferring secondary columns (such as transaction date in `RecordsTable`) to `xl` (`1280px`) so iPad Pro 13 portrait (`1032px`) fits the table without horizontal scrolling while iPad Pro 13 landscape (`1376px`) displays all columns.
   - Scale dashboard summary cards from 1 column on phone, 2 on `sm`, 3 on `lg` (iPad Pro 13 portrait), to 5 on `xl` (iPad Pro 13 landscape and desktop).

3. **Shared container and spacing**:
   - Standardize authenticated page `<main>` containers on `mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-6` so content aligns consistently with the header across all viewports.

## Consequences

- Phone and tablet users get native-feeling, scroll-free layouts without sacrificing any functionality or desktop density.
- List views (`RecordsTable`, `PeopleTable`, and payment history) maintain both a mobile card representation and a desktop/tablet table representation; any new fields or actions added to those views must be reflected in both layouts.
- The root layout configures `viewportFit: "cover"` so `env(safe-area-inset-bottom)` works on notched/home-indicator devices.
