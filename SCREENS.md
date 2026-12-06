# Keel screens

| Route | Screen | Reference |
|---|---|---|
| /login | Sign in (no app shell) | Login.dc.html |
| / | Home | Main.dc.html |
| /contacts | Contacts | Contacts.dc.html |
| /contacts/:id | Contact detail (build for `daniel-osei`; others reuse the template) | ContactDetail.dc.html |
| /companies | Companies | Companies.dc.html |
| /deals | Deals pipeline board | Deals.dc.html |
| /tasks | Tasks | Tasks.dc.html |
| /inbox | Inbox | Inbox.dc.html |
| /meetings | Meetings (week view) | Meetings.dc.html |
| /activities | Activities | Activities.dc.html |
| /workflows/:id | Workflow builder (`hand-off-won-deals`); /workflows redirects to it | Workflows.dc.html |
| /analytics | Analytics | Analytics.dc.html |
| /assistant | Keel AI | Assistant.dc.html |
| /settings/data | Settings → Data management (/settings redirects here) | Settings.dc.html |

Every screen except /login uses the AppShell: Sidebar + inset panel + TopBar with the breadcrumb shown below.

## Sidebar (Sidebar.dc.html)
Workspace switcher (Keel mark: accent square with a white hull shape; "Loomhaus", "Keel · Growth plan", chevrons) · "New record" button with `C` keycap + search icon button · Home, Inbox (badge 6 in accent), Keel AI · **Records**: Contacts 2,418, Companies 612, Deals 84 · **Work**: Tasks 9, Meetings · **Insight**: Activities, Workflows, Analytics · **Favourites** (coloured squares): Enterprise · Q1 push, Renewals due in 60d, Champions to nurture · spacer · Settings, Help & feedback · Storage card (18.8 / 20 GB, amber meter at 94%) · user row (Rhea Kapoor, rhea@loomhaus.io). Active item = panel bg + hairline ring. Section headers collapse.

## Screens
1. **Sign in** — two columns. Left (panel): logo, "New to Keel? Start free trial", "Welcome back", the **Explore the demo workspace** card (accent-soft, goes to /), Google + Microsoft buttons, email + password (show/hide), "Keep me signed in", Sign in (goes to /), Sign in with SSO, footer links + status. Right (bg with dot grid): "New · Keel AI writes your follow-ups" tag, headline "The CRM that tells you / what to do next.", paragraph, a floating deal card with stage progress and an AI hint, three stats.
2. **Home** — Header "Good morning, Rhea" + date + summary; Segmented Week/Month/Quarter, Customise, New deal. **Morning brief** AiCard with 3 suggestion wells (At risk / Opportunity / Prep), each with actions. KpiStrip: Open pipeline $2.84M, Won this quarter $612K (68% of $900K meter), Win rate 31.2%, Avg. sales cycle 38 days. Row: Revenue won area chart (13 weeks, dashed previous quarter) + Pipeline by stage bars with weighted forecast. Row: Deals that need attention table + Today's meetings (current one highlighted with Join). Row: My tasks checklist + Team this quarter bars.
3. **Contacts** — header with count, Import / Export / New contact. Underline tabs (All 2,418, My contacts, Champions, Recently added, Gone quiet, + New view). Toolbar: search, Owner chip, active Lifecycle filter, Add filter, sort, list/grid Segmented. Table: checkbox, name+email+avatar (links to detail), company logo+name, title, lifecycle tag, lead score meter+number (green ≥80, amber ≥60, grey), last activity (red if no reply), owner, more. Pagination footer. Selecting rows shows the floating bulk-action bar (Email, Add to list, Assign, Enrich, Delete, close).
4. **Contact detail** — left 320px profile (back, prev/next, big avatar, tags, 4 quick-action tiles, Details list with copy/edit, Lists, "Also at Brightwell" with buying roles); centre tabs Activity/Emails/Calls/Meetings/Notes/Files with a composer (Note/Email/Log call/Task), Upcoming meeting, timeline (email reply with Reply/Draft reply, stage change, meeting with AI summary, call, note with @mention); right 300px sunken: Relationship AiCard, Deals, Company, Open tasks.
5. **Companies** — 4 stat cards (Customers 148, Total ARR $3.92M, NRR 118%, Accounts at risk 7). Segmented All/Customers/Prospects/Churned, search, Industry/Health chips, sort, Columns. Table with logo, domain, industry, employees, HQ, ARR, open pipeline · count, 8-week health sparkline + health tag, owner.
6. **Deals** — header with pipeline selector "New business", summary line, Board/List/Forecast Segmented, New deal. Filter row. Kanban: Lead, Qualified, Demo, Proposal, Negotiation (cards per DESIGN.md), drag and drop between columns updates totals and shows a toast. Footer strip: Won this quarter $612K / Lost $238K with View closed.
7. **Tasks** — list grouped by Overdue / Today / Tomorrow / This week (collapsible), quick-add row ("Call Liam Friday 3pm about pricing", `T` key), rows: round checkbox, type icon, title, company, priority flag, due, assignee. Clicking a row opens the right detail panel (360px): status, priority, due, assignee, contact, deal, description, "Created by Keel AI" card, checklist, comments.
8. **Inbox** — left 360px list (To reply 6 / All mail / Sent / Snoozed; messages with unread dots, deal tags, AI "Buying signal", "Waiting 2 days"); centre thread (toolbar, collapsed earlier messages, open message with attachments, **Suggested reply** AiCard with tone Segmented Friendly/Concise/Formal, Rewrite, Edit, Send); right 280px contact context + deal + "Detected in this email" (meeting request, date, approval).
9. **Meetings** — week grid Mon 7 – Fri 11 Dec, 08:00–18:00, 56px per hour, events with a coloured left bar (customer/renewal/internal legend). Day/Week/Month/List Segmented, Today, arrows, Booking link, Schedule. Selected event (Legal review · Brightwell, Wed 15:00) is filled accent; right panel: guests with RSVP, Join button, AI prep brief, linked records, "Record & summarise" switch.
10. **Activities** — type filter chips with counts, team member chip; feed grouped by day (won deal, email reply, call with waveform player + "Summary ready", stage change, AI-created tasks, note, lost deal with reason). Right column: This week stats, By day bars, Most active reps.
11. **Workflows** — sub-header: name, version, Editor/Runs/Settings tabs, Active switch, Test run, Publish. Dotted canvas with zoom control and run stats; nodes Trigger → Action → Condition (selected) → Yes: Assign CSM, Post to Slack · No: Email sequence → Wait → Task; "+" add step; AI "Describe a change" box. Right inspector: step name, condition builder, Yes/No split, recent runs (one failed: Slack auth expired).
12. **Analytics** — date range + compare chips, Export, New report; tabs Overview/Revenue/Pipeline/Activity/Team/Saved reports. KpiStrip (Revenue YTD $2.96M, Avg deal $43,700, Win rate 31.2%, Pipeline coverage 3.2×). Revenue by month (2026 vs 2025, Monthly/Cumulative). Why we win and lose (bars). Stage conversion bars with % between stages and the biggest drop highlighted. Team performance table with quota meters. Lead source donut + insight.
13. **Keel AI** — left 260px chat history + "Keel AI can see" permissions card; centre conversation: user bubble, assistant answer with "Searched…" step, a risk table with action buttons, follow-up suggestion buttons, sources line, then a drafted email card with a typing caret; composer pinned at the bottom (attach, @record chip, Web chip, mic, send) + disclaimer. Scripted: sending a message appends a canned answer after a short typing delay.
14. **Settings → Data management** — settings nav (Account / Workspace / Developers). Tabs Imports/Exports/Duplicates 38/Storage/Recycle bin/Audit log. Storage used card (18.8/20 GB, stacked bar by module with legend, amber "94%" tag), AI clean-up suggestion, Storage by module table, Retention policies with selects and switches.
