# Keel: prompts for Claude Code

## Before you start
1. Unzip this pack into `E:\work\PORTFOLIO-PROJECTS\`, then rename the folder from `keel-handoff` to `keel`.
2. Make sure `CLAUDE.md` sits directly inside `keel` (not one folder deeper).
3. Open a terminal there and run `claude`. Claude Code reads `CLAUDE.md` automatically.
4. Paste the prompts **one at a time**, in order. After each one, check it in the browser (`npm run dev`) before pasting the next.
5. Don't rename `design-system`, `mock-data` or `reference`; the prompts look for them by name.

Tip: switch to plan mode (Shift+Tab twice) for prompt 1, approve the plan, then let it run. Run `/clear` between big prompts if the session gets long; CLAUDE.md is re-read automatically.

---

## Prompt 1: Project setup and theme
```
Read CLAUDE.md, DESIGN.md and SCREENS.md first.

Set up the project in this folder (keep the existing docs and folders):
- Vite + React + TypeScript, following the official shadcn/ui Vite guide (https://ui.shadcn.com/docs/installation/vite) with Tailwind CSS v4 and the "@/" alias.
- Install react-router-dom, lucide-react, recharts, sonner, tw-animate-css, @dnd-kit/core and @dnd-kit/sortable.
- Replace src/index.css with design-system/globals.css.
- Copy design-system/status.ts to src/lib/status.ts and mock-data/mock-data.ts to src/data/mock-data.ts. Fix import paths.
- Add shadcn components: button, input, textarea, select, checkbox, switch, tabs, table, sheet, dialog, dropdown-menu, tooltip, separator, scroll-area, sonner, chart, popover, command, avatar, badge.
- Restyle them to DESIGN.md section 4: button h-32 radius 8 with variants primary / secondary / ghost and size sm (h-28); icon button 32×32; input h-36 radius 8 with an accent focus ring; checkbox 16px radius 4 filled accent; switch 30×18 accent when on; popover/dropdown/dialog use shadow-pop and radius 12.
- Add src/lib/theme.ts (light/dark on <html>, saved to localStorage, defaults to system) and src/lib/format.ts (usd, compact USD like $2.84M / $612K, percentages, signed deltas with a real minus sign).

Run npm run build and npm run lint, fix every error, and show me the folder tree.
```

## Prompt 2: Shared components and a kit page
```
Build src/components/common per DESIGN.md section 4:
StatusTag (uses toneFor), StageTag, Avatar (tone 1–8, sizes 20/24/32/56), AvatarStack, CompanyLogo, Card + CardHeader, KpiStrip (one box split by vertical hairlines; label, value, delta with arrow + hint, or a meter), StatCard (small card with tinted icon tile), AiCard (ai-border utility) and AiMark, FilterChip (dashed "add", solid, and active-with-✕), Segmented, UnderlineTabs (with count pills), Meter, StackedBar, Legend dot, Sparkline (SVG polyline), FeedItem (tinted 28px icon tile + connector line), Kbd, Money (tabular nums), PageHeader (title, optional count tag, description, actions slot), EmptyState.

Then add a /kit route showing every component, every tone and every stage, with a theme toggle, so I can compare light and dark. Tokens only: no hex values in components.
Run build and lint, then fix everything.
```

## Prompt 3: App shell, sidebar and top bar
```
Build the AppShell from reference/Sidebar.dc.html and any page reference (e.g. reference/Main.dc.html):
- Sidebar 240px on the bg colour: workspace switcher (Keel mark: accent square with a white hull shape, "Loomhaus", "Keel · Growth plan"), "New record" button with a C keycap (opens a dropdown: Contact, Company, Deal, Task), search icon button, nav items with counts exactly as SCREENS.md lists, collapsible Records / Work / Insight / Favourites sections, Settings and Help at the bottom, the Storage card (amber meter 94%) and the user row with a dropdown (Profile, Theme, Sign out → /login).
- Active item: panel background + hairline ring + shadow-xs.
- Content area: ONE inset panel (bg-panel, border-line, radius 14, shadow-xs, margin 8px top/right/bottom) containing the 52px TopBar and the routed page.
- TopBar: sidebar toggle, breadcrumb from the route, search box that opens a ⌘K command palette (shadcn command) searching contacts, companies, deals and pages from mock data, theme toggle (moon/sun), notifications popover with 4 sample notifications.
- Below 1280px the sidebar becomes a 56px icon rail with tooltips; below 768px it is a Sheet opened from the toggle.
- Add every route from SCREENS.md with a placeholder page. /login has no shell.
Run build and lint, then fix everything.
```

## Prompt 4: Sign in and Home
```
Build /login to match reference/Login.dc.html: two columns, the "Explore the demo workspace" card, Google/Microsoft buttons, email + password (show/hide), keep-me-signed-in, Sign in and SSO buttons. Both Sign in and the demo card go to "/". The right side has the dot-grid background, headline, floating deal card and three stats. Stack to one column below 1024px (hide the right side).

Build "/" to match reference/Main.dc.html using mock data:
PageHeader with date, "Good morning, Rhea" and summary; Segmented Week/Month/Quarter, Customise, New deal. Morning brief AiCard (3 wells from morningBrief; "Snooze" and "Dismiss" remove the card with a toast). KpiStrip from homeKpis. Row 7/5: Revenue won area chart (Recharts, wonWeekly, accent area with soft gradient + dashed ink-4 line for last quarter, tooltip, works in dark) and Pipeline by stage bars from stageTotals with weighted forecast. Row 7/5: "Deals that need attention" table (attentionDealIds; last-touch text red ≥ 9 days, amber ≥ 7) and Today's meetings (current one highlighted with a Join button). Row 6/6: My tasks (checkboxes toggle local state) and Team this quarter bars (teamQuarter) with a Revenue/Activity Segmented.
Run build and lint, then fix everything.
```

## Prompt 5: Contacts, Contact detail and Companies
```
Build /contacts (reference/Contacts.dc.html): header with count tag and Import / Export / New contact (toasts), UnderlineTabs from contactTabs, toolbar (search filters by name/email/company live; Owner select; the Lifecycle filter chip can be cleared; sort by last activity or score; list/grid Segmented — grid shows contact cards). Table per SCREENS.md with row checkboxes and select-all. When 1+ rows are selected show the floating bulk-action bar (ink background) with Email, Add to list, Assign, Enrich, Delete and close. Pagination footer. Rows link to /contacts/:id.

Build /contacts/:id (reference/ContactDetail.dc.html) as a 3-column template driven by the contact id (Daniel Osei has the full timeline; others show their details with a shorter generic timeline). Composer tabs switch between Note / Email / Log call / Task forms; "Save note" adds the note to the top of the timeline. Below 1280px the right column moves into a Sheet opened from a header button.

Build /companies (reference/Companies.dc.html): 4 StatCards from companyStats, filters (Segmented All/Customers/Prospects/Churned using arr != null for customers), search, Industry and Health selects, the table with Sparkline + health tag. Clicking a company opens a right Sheet with its details, contacts and deals from mock data.
Run build and lint, then fix everything.
```

## Prompt 6: Deals board
```
Build /deals (reference/Deals.dc.html):
- Header: pipeline select (New business / Renewals), summary line from pipeline, Board/List/Forecast Segmented, New deal (opens a dialog that adds a card to Lead).
- Filter row: search, Owner multi-select with an AvatarStack, Close date select, removable "Value > $20K" chip, Add filter, "Hide Won & Lost", sort.
- Board: 5 columns from stages with headers per DESIGN.md (dot, name, count, total, +, probability bar). Totals start from stageTotals and update when cards move.
- Drag and drop cards between and within columns with @dnd-kit: the dragged card gets shadow-pop, −1.5° rotation and accent-line border; the drop slot is a dashed accent-line box on accent-soft; dropping in a new stage shows a toast "Moved Platform expansion to Proposal".
- Card: logo + company, flag tag (Hot / Upsell / Inbound, or "Quiet Nd" using quietTone), name, value, close date, probability, owner avatar. Clicking opens a deal Sheet (stage stepper, value, contacts, recent activity).
- List view: a table of the same deals. Forecast view: a simple bar per close month with commit / best case.
- Footer strip with Won / Lost this quarter.
Run build and lint, then fix everything.
```

## Prompt 7: Tasks, Inbox and Meetings
```
Build /tasks (reference/Tasks.dc.html): grouped list (collapsible groups with counts), quick-add input that adds a task to Today on Enter (press T to focus it), round checkboxes that strike through, priority flags, and a right detail panel (360px) for the selected task using taskDetail for TSK-1182 and the row data for others (checklist toggles, comment box adds a comment). List/Board/Calendar Segmented: Board groups by due group as columns.

Build /inbox (reference/Inbox.dc.html): three panes. Left: To reply / All mail / Sent / Snoozed tabs and the thread list (selecting a thread marks it read). Centre: toolbar (archive removes the thread with an undo toast), collapsed earlier messages that expand on click, the open message with attachment chips, and the Suggested reply AiCard whose Friendly / Concise / Formal Segmented swaps the text from openThread.suggestedReply; Edit turns it into a textarea; Send shows a toast and moves the thread to Sent. Right: contact context, deal card and "Detected in this email" actions (toasts).

Build /meetings (reference/Meetings.dc.html): week grid 08:00–18:00 at 56px per hour, events absolutely positioned from meetings (left colour bar by kind, short events show title only), legend, Day/Week/Month/List Segmented (Week is the real view; List shows the same meetings as a list), Today/prev/next (change the label only). Clicking an event selects it (filled accent) and shows it in the right panel; selectedMeeting fills the Brightwell one, others show their basic details.
Run build and lint, then fix everything.
```

## Prompt 8: Activities, Workflows, Analytics
```
Build /activities (reference/Activities.dc.html): type filter chips with counts (filter the feed), team member select, the day-grouped feed using FeedItem (won deal, email, call with a waveform play button that toggles play/pause and moves the progress, stage change, AI-created tasks, note, lost deal), and the right column (This week stats, By day bars, Most active).

Build /workflows/:id (reference/Workflows.dc.html): sub-header with tabs, Active switch, Test run (toast "Test run passed · 7 steps") and Publish. Canvas with the dot-grid utility: lay the workflow.nodes out as absolutely positioned cards joined by SVG connector paths, with Yes/No labels on the branch; clicking a node selects it (accent border + outline) and the right inspector shows that node's settings (the condition node shows the condition builder, split bar and recent runs). Zoom +/− scales the canvas. "Describe a change" input shows a toast. Runs tab: a table of recent runs.

Build /analytics (reference/Analytics.dc.html): filters, tabs (only Overview has content; others show EmptyState), KpiStrip from analyticsKpis, Revenue by month (Monthly / Cumulative toggle changes the series), Why we win and lose bars, Stage conversion bars from funnel (highlight the biggest drop in red), Team performance table with quota meters (amber under 40%), Lead source donut (Recharts Pie) with legend and the insight well.
Run build and lint, then fix everything.
```

## Prompt 9: Keel AI and Settings
```
Build /assistant (reference/Assistant.dc.html): left chat history (chatHistory) with New chat (⌘J), and the "Keel AI can see" card; centre conversation rendering assistantDemo (user bubble, "Searched…" step line, answer, risk table with action buttons, follow-up buttons, copy/regenerate/feedback icons and sources), then the drafted email card. Composer pinned to the bottom with attach, a removable @record chip, Web chip, mic and send. Sending any message appends the user bubble, shows a 3-dot typing indicator for ~1.2s, then streams a canned reply word by word. Clicking a follow-up button sends it as a message. No real AI calls.

Build /settings/data (reference/Settings.dc.html): settings sub-nav (only Data management is built; other links show EmptyState), tabs (Storage is built; Duplicates shows a short table of duplicate pairs with Merge buttons; others EmptyState), Storage used card with StackedBar + legend + amber 94% tag, AI clean-up AiCard (Review clean-up opens a dialog listing the three items with checkboxes and a "Free up 6.2 GB" button that updates the numbers), Storage by module table, Retention policies (selects + switches in local state; GDPR row is locked).
Run build and lint, then fix everything.
```

## Prompt 10: Polish and QA
```
Do a QA pass over every route in SCREENS.md:
1. Compare each screen with its reference file and fix layout, spacing, radius, type and copy differences.
2. Dark mode: check every screen. No hard-coded colours (except company logos), no unreadable text, charts readable, AI borders visible.
3. Numbers: tabular figures everywhere; totals must match mock data (pipeline $2.84M, won $612K, storage 18.8 GB).
4. Responsive at 1440, 1280, 1024 and 768: sidebar rail and sheet work, three-pane screens move their right panel into a Sheet, tables scroll inside their cards, headers and toolbars wrap.
5. Accessibility: visible focus, labelled icon buttons, keyboard-usable board (dnd-kit keyboard sensor), focus trapped in sheets/dialogs, contrast ≥ 4.5:1.
6. Remove dead code and `any` types, then run build and lint until both are clean.
Give me a short list of what you changed.
```

## Optional prompt 11: Deploy
```
Prepare this for static hosting on Vercel: add a vercel.json rewrite so client-side routes work, check that npm run build outputs to dist, and write a short README with how to run and deploy it.
```
