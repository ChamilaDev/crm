# Keel design system

**Look in one line:** refined and quiet — neutral greys, one indigo accent, crisp hairlines, dense but calm. Think Linear/Attio, not a template dashboard.

## 1. Layout
- **App frame:** page background `bg` (#f4f4f5 light / #09090b dark). Sidebar 240px sits directly on `bg` (no border).
- **Content panel:** everything right of the sidebar lives in ONE raised panel: `bg-panel`, 1px `border-line`, radius 14px, `shadow-xs`, margin 8px top/right/bottom. This inset panel is the signature of Keel.
- **Top bar** inside the panel: 52px, bottom hairline. Left: sidebar-toggle icon button, breadcrumb (muted segments, `/` separators, current page in ink 500). Right: search field (260px, sunken, "Search or jump to…" + ⌘ K keycaps), theme button, notifications button with an accent dot.
- **Page body:** padding 24px 28px 40px, vertical gap 20px. Page header = H1 22/30 600 + one muted line; actions on the right (secondary buttons, then one primary).
- **Three-pane screens** (contact detail, tasks, inbox, meetings, activities, workflows): panes split by 1px vertical hairlines; side panels use `bg-sunken` or `bg-panel`, 20px padding.

## 2. Colour (tokens in globals.css)
| Token | Light | Dark | Use |
|---|---|---|---|
| bg | #f4f4f5 | #09090b | app background |
| panel | #ffffff | #121215 | content panel, cards |
| sunken | #fafafa | #0e0e11 | table headers, wells, side panels |
| hover | #f4f4f6 | #1a1a1f | row/button hover, segmented track |
| line / line-2 | #ebebee / #dedee3 | #212127 / #2c2c33 | hairlines / input & outline borders |
| ink / ink-2 / ink-3 / ink-4 | #17171a / #5c5c66 / #85858f / #b4b4bc | #ededf0 / #a3a3ad / #73737d / #4a4a52 | text levels; ink-4 = disabled, chart "previous" |
| accent | #5b5bd6 | #7471ee | primary buttons, active, focus, charts |
| accent-soft / accent-line / accent-text | #efeffd / #d9d9f7 / #4646c0 | indigo 14% / 34% / #a9a7ff | selected rows, AI tints, links |
| green / amber / red / blue / violet | #16794f / #9a5a00 / #c03221 / #1f5fbf / #6d44c2 | #4fd39a / #f2b552 / #ff8577 / #79aaff / #b69cff | status text; each has a `-bg` tint |
| m1…m6 | indigo, sky, teal, amber, rose, grey | brighter versions | categorical chart/module colours |

## 3. Type
Inter everywhere (`font-feature-settings: "cv11","ss01","ss03"`). Numbers: `tabular-nums`.
- H1 22/30 600 −0.018em · H2 (card titles) 15/22 600 · H3 13.5/20 600
- Body 13.5/20 · small 12.5/18 · xs 11.5/16 · label 11/16 500 ink-3 · caps label 10.5/16 600 +0.06em uppercase ink-3
- KPI value 24/32 600 −0.03em

## 4. Components
- **Button** h-32 radius 8, 13px 500. Variants: `primary` (accent, white text, inner top highlight), `secondary` (panel bg, line-2 border, shadow-xs), `ghost` (transparent, ink-2 → hover bg). `sm` = h-28 radius 7.
- **Icon button** 32×32 radius 8, ghost; `bordered` variant.
- **Segmented** track `bg-hover` + 1px line, radius 9, padding 2; items h-26 radius 7; active = panel bg + hairline ring.
- **Underline tabs** 13px 500 ink-3; active ink with 2px ink underline; optional count pill.
- **Card** panel bg, 1px line, radius 12. Header 14px 16px 0, body 14px 16px 16px.
- **KpiStrip** one bordered box split into 4 cells by vertical hairlines: label, big value, delta (green/red with arrow) + muted comparison, or a meter.
- **StatusTag / StageTag** h-22, radius 6, 12px 500, tinted bg + coloured text + 6px dot. Outline variant for neutral labels.
- **Stage colours:** Lead grey · Qualified blue · Demo violet · Proposal amber · Negotiation accent · Won green · Lost red.
- **FilterChip** h-28 radius 7, dashed border ("Add filter") or solid; active filter = accent-soft bg + accent-line border + ✕.
- **Avatar** circle initials, 8 soft colour pairs (`avatarTone`), sizes 20/24/32/56; `AvatarStack` overlaps −4px with a 2px panel ring.
- **CompanyLogo** rounded square (radius 5–8) in the company's brand colour with its initial in white.
- **Table** header 36px sunken, 12px 500 ink-3; rows 48px, hairline separators, hover bg; selected row accent-soft; first/last cell 16px padding; checkbox 16px radius 4.
- **Meter** 6px track `bg-hover`, radius 3. **StackedBar** segments with 3px gaps, radius 3.
- **AI surfaces:** `AiCard` has a 1px gradient border (accent-line → line, 135°) on panel bg; `AiMark` is a 24px accent square (radius 7) with a white sparkle icon. Used for: morning brief, call summaries, suggested replies, meeting prep, relationship health, workflow "describe a change", data clean-up.
- **Feed item** 28px icon tile (radius 8, tinted by type) + 1px vertical connector line between items.
- **Kanban** columns `bg-sunken`, 1px line, radius 12, padding 10, gap 8. Header: 8px stage dot, name, count, total, + button, then a 3px stage-probability bar. Card: panel, radius 10, padding 12, logo + company + optional flag tag, deal name, value (15px 600), close date + probability + owner avatar. Dragging: `shadow-pop`, rotate −1.5°, accent-line border; drop target = dashed accent-line box on accent-soft.
- **Bulk-action bar** floating at the bottom centre: ink background, panel-colour text, radius 12, shadow-pop.
- **Switch** 30×18, accent when on.

## 5. Voice
Short, specific, helpful. Tell people what to do next ("Daniel hasn't replied in 9 days. A short call usually unblocks this stage."). No exclamation marks, no filler.
