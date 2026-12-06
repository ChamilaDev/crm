# Keel — project rules for Claude Code

Keel is a **front-end-only** CRM: contacts, companies, a deals pipeline, tasks, inbox, meetings, activity, workflows, analytics and an AI assistant ("Keel AI"). The demo workspace is **Loomhaus**, a design-software company; the signed-in user is **Rhea Kapoor, Head of Sales**.
There is **no backend**. All data comes from typed mock data in `src/data/`. Do not add APIs, auth, databases or servers. AI features are scripted from mock data, not real model calls.

## Read these first
- `DESIGN.md` — the design system. Follow it exactly. Keel is "refined and quiet": neutral greys, ONE indigo accent, hairlines, an inset rounded content panel beside the sidebar.
- `SCREENS.md` — every screen, its route and its content.
- `design-system/globals.css` — the theme (light + dark). Copy it to `src/index.css`.
- `design-system/status.ts` — status/stage tones and avatar colours. Copy to `src/lib/status.ts`.
- `mock-data/mock-data.ts` — the sample data. Copy to `src/data/mock-data.ts`.
- `reference/*.dc.html` — the approved designs as HTML. Open the matching file before building a screen and match its layout, content and copy. They use plain CSS classes from `reference/keel.css`; rebuild them with Tailwind + shadcn, don't copy the HTML.

## Stack
- Vite + React 18+ + TypeScript (strict)
- Tailwind CSS v4 + shadcn/ui (https://ui.shadcn.com/docs/installation/vite)
- React Router
- lucide-react icons (stroke 1.7, size 14–16)
- Recharts (via the shadcn `chart` component) for charts
- @dnd-kit/core + @dnd-kit/sortable for the deals board
- Font: Inter (400/500/600/700) from Google Fonts, with tabular figures for numbers

## Folder structure
```
src/
  components/ui/        shadcn components (generated, then restyled to DESIGN.md)
  components/layout/    AppShell, Sidebar, TopBar, PageHeader, DetailPanel
  components/common/    StatusTag, StageTag, Avatar, AvatarStack, CompanyLogo, Kpi, KpiStrip, Card, AiCard, AiMark,
                        FilterChip, Segmented, UnderlineTabs, Meter, StackedBar, Legend, Sparkline, FeedItem, EmptyState, Money
  features/<area>/      auth, home, contacts, companies, deals, tasks, inbox, meetings, activities, workflows, analytics, assistant, settings
  data/                 mock-data.ts (+ selectors)
  lib/                  utils.ts, theme.ts, status.ts, format.ts
  routes.tsx
```

## Rules
- Theme tokens only (`bg-panel`, `text-ink-2`, `border-line`, `bg-accent-soft`…). The indigo is `bg-brand` / `bg-primary` / `text-accent-text`; note that shadcn's `bg-accent` is only the grey hover surface. No hex in components. The only exception is company logo tiles, whose colours come from mock data.
- Every screen must look right in **light and dark**. The moon/sun button in the top bar sets `.dark` on `<html>` and remembers it in localStorage (default: system).
- Numbers use Inter with `tabular-nums` (the `num` utility). Money is USD: `Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0})`; compact KPIs as `$2.84M`, `$612K`.
- Statuses and deal stages render through `StatusTag` / `StageTag` (soft tinted pill, 6px dot, 6px radius). Never invent new colours for a status: use `toneFor()`.
- One accent only (indigo). Green/amber/red/blue/violet are for status meaning, never decoration.
- Shadows: only the subtle `shadow-xs` on panels/buttons and `shadow-pop` on floating things (popovers, dragged cards, the bulk-action bar, composer). No gradients except the 1px AI border (see DESIGN.md).
- Accessible: real buttons/links/labels, `aria-label` on icon buttons, focus rings, contrast ≥ 4.5:1.
- Responsive: the sidebar collapses to a 56px icon rail below 1280px and becomes a Sheet below 768px; three-pane screens drop their right panel into a Sheet below 1280px; tables scroll inside their card.
- Interactions are local state only (filters, selection, drag, checkboxes, toggles). Actions that would reach a server show a toast (sonner).
- No `any`. After each screen run `npm run build` and `npm run lint` and fix every error.
