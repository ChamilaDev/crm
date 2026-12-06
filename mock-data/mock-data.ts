// Keel mock data. Copy to src/data/mock-data.ts.
// Fictional workspace: Loomhaus (design software). Today is Sunday 6 December 2026. Money in USD.
// Every company and person here is invented. Totals are consistent across screens — keep them that way.

import type { AvatarTone, Priority, Stage } from "@/lib/status";

export const TODAY = "2026-12-06";

// ───────── People ─────────
export type Member = { id: string; name: string; initials: string; tone: AvatarTone; role: string; email: string };
export const me: Member = { id: "rk", name: "Rhea Kapoor", initials: "RK", tone: 5, role: "Head of Sales", email: "rhea@loomhaus.io" };
export const team: Member[] = [
  me,
  { id: "so", name: "Sam Okoro", initials: "SO", tone: 3, role: "Account Executive", email: "sam@loomhaus.io" },
  { id: "lf", name: "Lena Fischer", initials: "LF", tone: 2, role: "Account Executive", email: "lena@loomhaus.io" },
  { id: "at", name: "Aiko Tanaka", initials: "AT", tone: 7, role: "Account Manager", email: "aiko@loomhaus.io" },
  { id: "mr", name: "Mateo Ruiz", initials: "MR", tone: 4, role: "Account Executive", email: "mateo@loomhaus.io" },
  { id: "nb", name: "Noah Brennan", initials: "NB", tone: 6, role: "SDR", email: "noah@loomhaus.io" },
];
export const memberById = (id: string) => team.find((m) => m.id === id)!;

export const workspace = { name: "Loomhaus", plan: "Growth plan", counts: { contacts: 2418, companies: 612, deals: 84, tasks: 9, inbox: 6 } };

// ───────── Companies ─────────
export type Health = "Healthy" | "Watch" | "At risk" | "New" | "Cold";
export type Company = {
  id: string; name: string; domain: string; color: string; industry: string; employees: number; hq: string;
  arr: number | null; openPipeline: number | null; openDeals: number; health: Health; health8w: number[]; owner: string;
};
export const companies: Company[] = [
  { id: "brightwell", name: "Brightwell Health", domain: "brightwell.health", color: "#0f9f6e", industry: "Healthcare", employees: 4800, hq: "London", arr: 24000, openPipeline: 186000, openDeals: 2, health: "Healthy", health8w: [5, 6, 6, 7, 8, 8, 9, 9], owner: "rk" },
  { id: "pinecrest", name: "Pinecrest University", domain: "pinecrest.edu", color: "#166534", industry: "Education", employees: 12400, hq: "Boston", arr: null, openPipeline: 210000, openDeals: 1, health: "New", health8w: [1, 2, 2, 3, 4, 5, 6, 7], owner: "rk" },
  { id: "northbeam", name: "Northbeam Retail", domain: "northbeam.co", color: "#2f6fe4", industry: "Retail", employees: 2150, hq: "Amsterdam", arr: 41500, openPipeline: 96000, openDeals: 1, health: "Healthy", health8w: [6, 6, 7, 7, 7, 8, 8, 9], owner: "so" },
  { id: "cobalt", name: "Cobalt Freight", domain: "cobaltfreight.com", color: "#1e3a8a", industry: "Logistics", employees: 3600, hq: "Rotterdam", arr: 18000, openPipeline: 142000, openDeals: 1, health: "Watch", health8w: [7, 6, 6, 5, 5, 6, 5, 5], owner: "lf" },
  { id: "atlas", name: "Atlas Studio", domain: "atlas.studio", color: "#e8590c", industry: "Design agency", employees: 180, hq: "Berlin", arr: 38400, openPipeline: 64000, openDeals: 1, health: "Healthy", health8w: [6, 7, 7, 8, 8, 9, 9, 10], owner: "at" },
  { id: "tidewater", name: "Tidewater Energy", domain: "tidewater.energy", color: "#0369a1", industry: "Energy", employees: 9200, hq: "Aberdeen", arr: null, openPipeline: 120000, openDeals: 1, health: "At risk", health8w: [6, 5, 5, 4, 3, 3, 2, 2], owner: "lf" },
  { id: "solace", name: "Solace Hotels", domain: "solacehotels.com", color: "#b45309", industry: "Hospitality", employees: 6300, hq: "Lisbon", arr: 12000, openPipeline: 78000, openDeals: 1, health: "Watch", health8w: [5, 5, 4, 5, 4, 4, 4, 3], owner: "nb" },
  { id: "quillon", name: "Quillon Robotics", domain: "quillon.ai", color: "#7c3aed", industry: "Robotics", employees: 420, hq: "Munich", arr: 36000, openPipeline: null, openDeals: 0, health: "Healthy", health8w: [3, 4, 5, 6, 7, 7, 8, 9], owner: "so" },
  { id: "marlow", name: "Marlow Bank", domain: "marlowbank.com", color: "#374151", industry: "Financial services", employees: 21000, hq: "Edinburgh", arr: null, openPipeline: 48000, openDeals: 1, health: "New", health8w: [1, 1, 2, 2, 3, 3, 3, 4], owner: "mr" },
  { id: "kestrel", name: "Kestrel Aero", domain: "kestrel-aero.com", color: "#0e7490", industry: "Aerospace", employees: 1900, hq: "Toulouse", arr: null, openPipeline: 54000, openDeals: 1, health: "New", health8w: [1, 2, 2, 2, 3, 3, 4, 4], owner: "lf" },
  { id: "meadow", name: "Meadow Foods", domain: "meadowfoods.com", color: "#65a30d", industry: "Food & beverage", employees: 860, hq: "Cork", arr: null, openPipeline: 28500, openDeals: 1, health: "Cold", health8w: [2, 2, 1, 1, 2, 1, 1, 1], owner: "mr" },
  { id: "orbit", name: "Orbit Media", domain: "orbitmedia.tv", color: "#db2777", industry: "Media", employees: 240, hq: "Manchester", arr: null, openPipeline: 22000, openDeals: 1, health: "Cold", health8w: [1, 1, 2, 1, 1, 2, 1, 1], owner: "at" },
  // board-only companies
  { id: "fennick", name: "Fennick Labs", domain: "fennicklabs.com", color: "#0891b2", industry: "Research", employees: 310, hq: "Cambridge", arr: null, openPipeline: 18000, openDeals: 1, health: "New", health8w: [0, 0, 1, 1, 2, 2, 3, 3], owner: "so" },
  { id: "harbor", name: "Harbor & Vine", domain: "harborvine.com", color: "#9333ea", industry: "Retail", employees: 540, hq: "Bristol", arr: null, openPipeline: 31000, openDeals: 1, health: "New", health8w: [1, 1, 2, 2, 2, 3, 3, 3], owner: "nb" },
  { id: "elmstead", name: "Elmstead Group", domain: "elmstead.com", color: "#be123c", industry: "Professional services", employees: 1200, hq: "Leeds", arr: null, openPipeline: 44000, openDeals: 1, health: "New", health8w: [1, 2, 2, 3, 3, 3, 4, 4], owner: "so" },
  { id: "granite", name: "Granite Legal", domain: "granitelegal.com", color: "#57534e", industry: "Legal", employees: 380, hq: "London", arr: null, openPipeline: 58000, openDeals: 1, health: "New", health8w: [2, 2, 3, 3, 4, 4, 5, 5], owner: "mr" },
];
export const companyById = (id: string) => companies.find((c) => c.id === id)!;
export const companyStats = { customers: 148, customersAddedQ: 9, totalArr: 3920000, arrYoY: 18.2, nrr: 118, atRisk: 7, atRiskArr: 214000 };

// ───────── Contacts ─────────
export type Lifecycle = "Lead" | "Qualified" | "Opportunity" | "Customer";
export type Contact = {
  id: string; name: string; initials: string; tone: AvatarTone; email: string; phone?: string; title: string; companyId: string;
  lifecycle: Lifecycle; score: number; lastActivity: string; lastActivityAlert?: boolean; owner: string; tags?: string[];
};
export const contacts: Contact[] = [
  { id: "daniel-osei", name: "Daniel Osei", initials: "DO", tone: 1, email: "daniel.osei@brightwell.health", phone: "+44 20 7946 0188", title: "VP Operations", companyId: "brightwell", lifecycle: "Customer", score: 92, lastActivity: "Email reply · 2h ago", owner: "rk", tags: ["Champion", "Decision maker"] },
  { id: "sofia-marquez", name: "Sofia Marquez", initials: "SM", tone: 5, email: "sofia@northbeam.co", title: "Head of Design", companyId: "northbeam", lifecycle: "Opportunity", score: 86, lastActivity: "Meeting · yesterday", owner: "so" },
  { id: "liam-carter", name: "Liam Carter", initials: "LC", tone: 2, email: "liam.carter@cobaltfreight.com", title: "CTO", companyId: "cobalt", lifecycle: "Opportunity", score: 78, lastActivity: "Call · 2 days ago", owner: "lf" },
  { id: "hana-sato", name: "Hana Sato", initials: "HS", tone: 4, email: "hana@atlas.studio", title: "Director of Brand", companyId: "atlas", lifecycle: "Customer", score: 95, lastActivity: "Email sent · 3h ago", owner: "at" },
  { id: "ethan-wright", name: "Ethan Wright", initials: "EW", tone: 6, email: "e.wright@marlowbank.com", title: "Procurement Lead", companyId: "marlow", lifecycle: "Qualified", score: 64, lastActivity: "Note · 4 days ago", owner: "mr" },
  { id: "amara-nwosu", name: "Amara Nwosu", initials: "AN", tone: 3, email: "a.nwosu@pinecrest.edu", title: "Dean of Digital", companyId: "pinecrest", lifecycle: "Opportunity", score: 88, lastActivity: "Meeting today · 10:30", owner: "rk" },
  { id: "lucas-moreau", name: "Lucas Moreau", initials: "LM", tone: 7, email: "lucas@solacehotels.com", title: "COO", companyId: "solace", lifecycle: "Qualified", score: 71, lastActivity: "Demo booked · Dec 6", owner: "nb" },
  { id: "priya-raman", name: "Priya Raman", initials: "PR", tone: 8, email: "priya@quillon.ai", title: "Product Lead", companyId: "quillon", lifecycle: "Customer", score: 90, lastActivity: "Kickoff · 3 days ago", owner: "so" },
  { id: "jonas-berg", name: "Jonas Berg", initials: "JB", tone: 2, email: "jonas.berg@meadowfoods.com", title: "Marketing Director", companyId: "meadow", lifecycle: "Lead", score: 42, lastActivity: "Form fill · 5 days ago", owner: "mr" },
  { id: "chloe-bennett", name: "Chloe Bennett", initials: "CB", tone: 5, email: "chloe@kestrel-aero.com", title: "Ops Manager", companyId: "kestrel", lifecycle: "Qualified", score: 58, lastActivity: "Email opened · 1 week", owner: "lf" },
  { id: "omar-haddad", name: "Omar Haddad", initials: "OH", tone: 4, email: "omar@orbitmedia.tv", title: "Creative Director", companyId: "orbit", lifecycle: "Lead", score: 37, lastActivity: "Webinar · 2 weeks", owner: "at" },
  { id: "grace-kim", name: "Grace Kim", initials: "GK", tone: 1, email: "grace.kim@tidewater.energy", title: "IT Director", companyId: "tidewater", lifecycle: "Opportunity", score: 74, lastActivity: "No reply · 12 days", lastActivityAlert: true, owner: "lf" },
];
export const contactTabs = [
  { label: "All contacts", count: 2418 }, { label: "My contacts", count: 412 }, { label: "Champions", count: 38 },
  { label: "Recently added", count: 64 }, { label: "Gone quiet", count: 27 },
];
export const brightwellPeople = [
  { name: "Megan Abara", initials: "MA", tone: 3 as AvatarTone, title: "Head of Legal", role: "Blocker" },
  { name: "Tom Fielding", initials: "TF", tone: 8 as AvatarTone, title: "CFO", role: "Economic buyer" },
  { name: "Isla Shah", initials: "IS", tone: 7 as AvatarTone, title: "Design Ops Lead", role: "User" },
];

// ───────── Deals ─────────
export type Deal = {
  id: string; name: string; companyId: string; value: number; stage: Stage; close: string; owner: string;
  quietDays?: number; flag?: "Hot" | "Upsell" | "Inbound"; lastTouch?: string;
};
export const deals: Deal[] = [
  { id: "d-meadow", name: "Packaging team", companyId: "meadow", value: 28500, stage: "Lead", close: "Jan 30", owner: "mr" },
  { id: "d-orbit", name: "Agency plan", companyId: "orbit", value: 22000, stage: "Lead", close: "Feb 12", owner: "at" },
  { id: "d-fennick", name: "Research workspace", companyId: "fennick", value: 18000, stage: "Lead", close: "Feb 20", owner: "so", flag: "Inbound" },
  { id: "d-marlow", name: "Brand team pilot", companyId: "marlow", value: 48000, stage: "Qualified", close: "Jan 16", owner: "mr" },
  { id: "d-kestrel", name: "Engineering docs", companyId: "kestrel", value: 54000, stage: "Qualified", close: "Jan 24", owner: "lf", quietDays: 6 },
  { id: "d-harbor", name: "Retail design seats", companyId: "harbor", value: 31000, stage: "Qualified", close: "Feb 3", owner: "nb" },
  { id: "d-cobalt", name: "Platform expansion", companyId: "cobalt", value: 142000, stage: "Demo", close: "Jan 20", owner: "lf" },
  { id: "d-solace", name: "Multi-property", companyId: "solace", value: 78000, stage: "Demo", close: "Jan 9", owner: "nb", quietDays: 8, lastTouch: "8 days ago" },
  { id: "d-elmstead", name: "Marketing hub", companyId: "elmstead", value: 44000, stage: "Demo", close: "Jan 28", owner: "so" },
  { id: "d-pinecrest", name: "Campus licence", companyId: "pinecrest", value: 210000, stage: "Proposal", close: "Dec 31", owner: "rk", flag: "Hot", lastTouch: "Today" },
  { id: "d-tidewater", name: "Security review", companyId: "tidewater", value: 120000, stage: "Proposal", close: "Dec 22", owner: "lf", quietDays: 12, lastTouch: "12 days ago" },
  { id: "d-northbeam", name: "Design system seats", companyId: "northbeam", value: 96000, stage: "Proposal", close: "Jan 8", owner: "so" },
  { id: "d-brightwell", name: "Enterprise rollout", companyId: "brightwell", value: 186000, stage: "Negotiation", close: "Dec 19", owner: "rk", quietDays: 9, lastTouch: "9 days ago" },
  { id: "d-atlas", name: "Renewal + 40 seats", companyId: "atlas", value: 64000, stage: "Negotiation", close: "Dec 15", owner: "at", flag: "Upsell", lastTouch: "2 days ago" },
  { id: "d-granite", name: "Firm-wide licence", companyId: "granite", value: 58000, stage: "Negotiation", close: "Dec 28", owner: "mr" },
];
/** Whole-pipeline totals (the board shows 3 sample cards per column; these are the full counts). */
export const stageTotals: Record<Exclude<Stage, "Won" | "Lost">, { count: number; value: number }> = {
  Lead: { count: 22, value: 412000 }, Qualified: { count: 19, value: 538000 }, Demo: { count: 16, value: 604000 },
  Proposal: { count: 15, value: 741000 }, Negotiation: { count: 12, value: 545000 },
}; // sums: 84 deals, $2.84M
export const pipeline = { open: 84, value: 2840000, weighted: 1060000, wonQ: 612000, wonQCount: 14, lostQ: 238000, lostQCount: 9, leadToWon: 11.8 };
export const attentionDealIds = ["d-brightwell", "d-pinecrest", "d-tidewater", "d-atlas", "d-solace"];

// ───────── Home ─────────
export const homeKpis = [
  { label: "Open pipeline", value: "$2.84M", delta: "+12.4%", deltaTone: "green", hint: "vs last quarter" },
  { label: "Won this quarter", value: "$612K", meter: 68, hint: "68% of $900K" },
  { label: "Win rate", value: "31.2%", delta: "+3.1 pts", deltaTone: "green", hint: "vs last quarter" },
  { label: "Avg. sales cycle", value: "38 days", delta: "−4 days", deltaTone: "green", hint: "faster" },
] as const;
export const morningBrief = [
  { tone: "red", tag: "At risk", meta: "Brightwell Health · $186K", text: "Daniel Osei hasn’t replied in 9 days and legal review is still open. A short call usually unblocks this stage.", actions: ["Draft follow-up", "Snooze"] },
  { tone: "green", tag: "Opportunity", meta: "Atlas Studio · renewal", text: "Seat usage hit 97% this month. Hana asked about adding the motion team, which is a likely 40-seat upsell.", actions: ["Create upsell deal", "Dismiss"] },
  { tone: "blue", tag: "Prep", meta: "10:30 · Pinecrest University", text: "Amara will bring their CIO. Last call notes flag SSO and data residency as the open questions.", actions: ["Open prep notes", "Join call"] },
] as const;
export const wonWeekly = {
  labels: ["Sep 7", "Sep 14", "Sep 21", "Sep 28", "Oct 5", "Oct 12", "Oct 19", "Oct 26", "Nov 2", "Nov 9", "Nov 16", "Nov 23", "Nov 30"],
  thisQuarter: [38, 52, 44, 61, 57, 72, 49, 80, 68, 91, 77, 96, 104], // $K, sums to 889
  lastQuarter: [30, 41, 39, 45, 50, 48, 55, 52, 60, 58, 63, 66, 70],
  total: 889000, delta: 31,
};
export const todayMeetings = [
  { title: "Pinecrest · CIO deep-dive", time: "10:30 – 11:15", where: "Google Meet", color: "var(--accent-brand)", current: true, people: ["rk"] },
  { title: "Atlas Studio · renewal terms", time: "12:00 – 12:30", where: "Zoom", color: "var(--m3)", people: ["at"] },
  { title: "Pipeline review", time: "14:00 – 15:00", where: "Sales room", color: "var(--m4)", people: ["so", "lf", "mr"] },
  { title: "Solace Hotels · demo", time: "16:30 – 17:00", where: "Teams", color: "var(--m5)", people: ["nb"] },
];
export const teamQuarter = [
  { member: "rk", won: 4, revenue: 164000, winRate: 36, cycle: 34, quota: 82 },
  { member: "so", won: 4, revenue: 148000, winRate: 33, cycle: 31, quota: 74 },
  { member: "lf", won: 2, revenue: 122000, winRate: 29, cycle: 45, quota: 61 },
  { member: "at", won: 2, revenue: 104000, winRate: 31, cycle: 37, quota: 52 },
  { member: "mr", won: 2, revenue: 74000, winRate: 22, cycle: 49, quota: 37 },
]; // revenue sums to $612K, won sums to 14

// ───────── Tasks ─────────
export type TaskType = "mail" | "phone" | "calendar" | "note" | "file";
export type Task = { id: string; title: string; type: TaskType; companyId?: string; dealId?: string; priority: Priority; due: string; group: "Overdue" | "Today" | "Tomorrow" | "This week"; assignee: string; done?: boolean; byAi?: boolean };
export const tasks: Task[] = [
  { id: "TSK-1182", title: "Send revised order form to Daniel Osei", type: "mail", companyId: "brightwell", dealId: "d-brightwell", priority: "Urgent", due: "Dec 4", group: "Overdue", assignee: "rk", byAi: true },
  { id: "TSK-1179", title: "Reply to Grace Kim about SOC 2 report", type: "mail", companyId: "tidewater", dealId: "d-tidewater", priority: "High", due: "Dec 5", group: "Overdue", assignee: "lf" },
  { id: "TSK-1190", title: "Confirm SSO requirements with Pinecrest IT", type: "phone", companyId: "pinecrest", dealId: "d-pinecrest", priority: "High", due: "Today", group: "Today", assignee: "rk", byAi: true },
  { id: "TSK-1191", title: "Book exec sponsor intro: Tidewater", type: "calendar", companyId: "tidewater", priority: "Medium", due: "Today", group: "Today", assignee: "rk" },
  { id: "TSK-1192", title: "Prep agenda for pipeline review", type: "note", priority: "Medium", due: "Today", group: "Today", assignee: "rk" },
  { id: "TSK-1187", title: "Log notes from Quillon kickoff", type: "note", companyId: "quillon", priority: "Low", due: "Today", group: "Today", assignee: "so", done: true },
  { id: "TSK-1194", title: "Share pricing for 40 extra seats with Hana", type: "mail", companyId: "atlas", dealId: "d-atlas", priority: "High", due: "Dec 7", group: "Tomorrow", assignee: "at", byAi: true },
  { id: "TSK-1195", title: "Send case study pack to Lucas Moreau", type: "mail", companyId: "solace", dealId: "d-solace", priority: "Medium", due: "Dec 7", group: "Tomorrow", assignee: "nb" },
  { id: "TSK-1196", title: "Build one-page ROI summary for Brightwell board", type: "file", companyId: "brightwell", dealId: "d-brightwell", priority: "High", due: "Dec 10", group: "This week", assignee: "rk", byAi: true },
  { id: "TSK-1197", title: "Follow up on Kestrel technical questions", type: "phone", companyId: "kestrel", dealId: "d-kestrel", priority: "Medium", due: "Dec 11", group: "This week", assignee: "lf" },
  { id: "TSK-1198", title: "Quarterly business review deck: Northbeam", type: "file", companyId: "northbeam", priority: "Low", due: "Dec 12", group: "This week", assignee: "so" },
];
export const taskDetail = {
  id: "TSK-1182", status: "Overdue · 2 days", due: "Fri 4 Dec · 17:00", contactId: "daniel-osei",
  description: "Update seat count to 320, apply the 12% multi-year discount and split invoicing across the two cost centres Tom asked for. Attach the DPA with Megan’s redlines.",
  aiSource: "Pricing walkthrough · Nov 28",
  checklist: [{ label: "Update seats and discount", done: true }, { label: "Split invoice by cost centre", done: false }, { label: "Attach DPA with redlines", done: false }],
  comments: [{ member: "so", when: "yesterday", text: "Finance approved the 12%. Template is in the deal files." }],
};

// ───────── Inbox ─────────
export type Thread = { id: string; from: string; initials: string; tone: AvatarTone; subject: string; preview: string; time: string; unread?: boolean; dealId?: string; attachments?: number; signal?: { tone: "green" | "red"; label: string } };
export const inbox: Thread[] = [
  { id: "t1", from: "Daniel Osei", initials: "DO", tone: 1, subject: "Re: Order form v3", preview: "Thanks Rhea, the seat count looks right. Megan has two comments on the DPA…", time: "8:12", dealId: "d-brightwell", attachments: 2 },
  { id: "t2", from: "Amara Nwosu", initials: "AN", tone: 3, subject: "Our CIO will join at 10:30", preview: "Quick heads-up: Joel would like to cover SSO, data residency and the rollout plan…", time: "7:40", unread: true },
  { id: "t3", from: "Hana Sato", initials: "HS", tone: 4, subject: "Adding the motion team?", preview: "We’re bringing 40 motion designers onto Loomhaus next quarter. Can you send…", time: "Yesterday", unread: true, signal: { tone: "green", label: "Buying signal" } },
  { id: "t4", from: "Grace Kim", initials: "GK", tone: 1, subject: "SOC 2 report request", preview: "Before our security review can move forward, we need the latest SOC 2 Type II…", time: "Dec 4", signal: { tone: "red", label: "Waiting 2 days" } },
  { id: "t5", from: "Lucas Moreau", initials: "LM", tone: 7, subject: "Demo time change", preview: "Could we move the demo to 16:30 on Sunday? Two of our GMs are travelling…", time: "Dec 3" },
  { id: "t6", from: "Liam Carter", initials: "LC", tone: 2, subject: "API rate limits for the expansion", preview: "Our engineering team wants to understand the limits on the Enterprise plan before…", time: "Dec 2" },
];
export const openThread = {
  subject: "Re: Order form v3", participants: "Daniel Osei, Megan Abara, you",
  earlier: [
    { from: "You", initials: "RK", tone: 5 as AvatarTone, text: "Hi Daniel, attached is v3 of the order form with 320 seats and the multi-year…", when: "Dec 2" },
    { from: "Megan Abara", initials: "MA", tone: 3 as AvatarTone, text: "Adding myself here. I’ll review the DPA this week.", when: "Dec 3" },
  ],
  body: [
    "Hi Rhea,",
    "Thanks for turning this around so quickly. The seat count and discount look right to us, and Tom is happy with the split invoicing.",
    "Megan has two comments on the DPA, mainly around data residency for our EU team. Could we do a quick call with her on Wednesday afternoon? Ideally before 4pm UK time.",
    "Once that’s settled I can take it to the board on the 12th.",
    "Best,\nDaniel",
  ],
  attachments: [{ name: "DPA_redlines_MA.pdf", size: "412 KB" }, { name: "Order_form_v3_signed-off.docx", size: "96 KB" }],
  suggestedReply: {
    Friendly: "Hi Daniel, great news, thank you. Wednesday works. I’ve sent Megan and you an invite for Wed 9 Dec, 15:00–15:30 UK and our DPO will join to cover EU data residency.\n\nI’ll also have the one-page ROI summary ready for your board by Thursday.",
    Concise: "Thanks Daniel. Invite sent for Wed 9 Dec, 15:00–15:30 UK with Megan and our DPO. ROI summary to you by Thursday.",
    Formal: "Dear Daniel, thank you for confirming. I have scheduled a call with Megan and our Data Protection Officer for Wednesday 9 December, 15:00–15:30 UK time. I will share the ROI summary for your board ahead of Thursday.",
  },
  detected: [{ icon: "calendar", label: "Meeting request · Wed pm", action: "Book" }, { icon: "flag", label: "Board review · Dec 12", action: "Add" }, { icon: "check", label: "Pricing approved", action: "Logged" }],
};

// ───────── Meetings (week of Mon 7 – Fri 11 Dec) ─────────
export type MeetingKind = "customer" | "renewal" | "internal" | "intro";
export type Meeting = { id: string; day: 0 | 1 | 2 | 3 | 4; start: number; duration: number; title: string; who: string; kind: MeetingKind; selected?: boolean };
export const meetingColor: Record<MeetingKind, string> = { customer: "var(--m1)", renewal: "var(--m3)", internal: "var(--ink-4)", intro: "var(--m4)" };
export const week = { label: "7 – 11 December 2026", days: [["Mon", 7], ["Tue", 8], ["Wed", 9], ["Thu", 10], ["Fri", 11]] as const, startHour: 8, endHour: 18 };
export const meetings: Meeting[] = [
  { id: "m1", day: 0, start: 9, duration: 0.5, title: "Weekly sales stand-up", who: "Internal", kind: "internal" },
  { id: "m2", day: 0, start: 11, duration: 1, title: "Cobalt Freight · technical demo", who: "Liam Carter +3", kind: "customer" },
  { id: "m3", day: 0, start: 14, duration: 0.75, title: "Kestrel Aero · discovery", who: "Chloe Bennett", kind: "renewal" },
  { id: "m4", day: 1, start: 9, duration: 0.5, title: "Weekly 1:1 · Sam", who: "Internal", kind: "internal" },
  { id: "m5", day: 1, start: 10, duration: 1.5, title: "Northbeam · QBR", who: "Sofia Marquez +4", kind: "customer" },
  { id: "m6", day: 1, start: 13.5, duration: 0.5, title: "Marlow Bank · intro", who: "Ethan Wright", kind: "intro" },
  { id: "m7", day: 1, start: 16, duration: 1, title: "Solace Hotels · demo", who: "Lucas Moreau +2", kind: "customer" },
  { id: "m8", day: 2, start: 10, duration: 0.5, title: "Forecast call", who: "Internal", kind: "internal" },
  { id: "m9", day: 2, start: 11.5, duration: 1, title: "Pinecrest · follow-up", who: "Amara Nwosu +1", kind: "renewal" },
  { id: "m10", day: 2, start: 15, duration: 0.5, title: "Legal review · Brightwell", who: "Daniel Osei, Megan Abara", kind: "customer", selected: true },
  { id: "m11", day: 3, start: 9.5, duration: 1, title: "Tidewater · security review", who: "Grace Kim +2", kind: "customer" },
  { id: "m12", day: 3, start: 12, duration: 1, title: "Team lunch", who: "Bricklane Kitchen", kind: "intro" },
  { id: "m13", day: 3, start: 15, duration: 1, title: "Atlas Studio · renewal signing", who: "Hana Sato", kind: "renewal" },
  { id: "m14", day: 4, start: 10, duration: 1, title: "Pipeline review", who: "Internal", kind: "internal" },
  { id: "m15", day: 4, start: 13, duration: 0.5, title: "Meadow Foods · intro", who: "Jonas Berg", kind: "intro" },
  { id: "m16", day: 4, start: 15.5, duration: 1.5, title: "Brightwell board prep", who: "Daniel Osei", kind: "customer" },
];
export const selectedMeeting = {
  title: "Legal review · Brightwell × Loomhaus", when: "Wed 9 Dec · 15:00", time: "15:00 – 15:30 · 30 min · Google Meet",
  guests: [
    { name: "Daniel Osei", initials: "DO", tone: 1 as AvatarTone, sub: "Brightwell · VP Operations", rsvp: "Yes" },
    { name: "Megan Abara", initials: "MA", tone: 3 as AvatarTone, sub: "Brightwell · Head of Legal", rsvp: "Yes" },
    { name: "Rhea Kapoor", initials: "RK", tone: 5 as AvatarTone, sub: "Organiser" },
    { name: "James Whitlow", initials: "JW", tone: 8 as AvatarTone, sub: "Loomhaus · Data Protection", rsvp: "Maybe" },
  ],
  prep: "Megan flagged two DPA clauses: EU data residency (§4.2) and sub-processor notice (§7). Both are covered by the EU hosting add-on.",
  goal: "Agree DPA wording so Daniel can take it to the board on Dec 12.",
};

// ───────── Activities ─────────
export const activityCounts = { All: 1284, Emails: 742, Calls: 186, Meetings: 64, "Deal changes": 97, Notes: 121, Tasks: 74 };
export const activityWeek = { emails: [742, "+8%"], calls: [186, "+14%"], meetings: [64, "−3%"], replyRate: ["38%", "+2.4 pts"], byDay: [72, 90, 84, 96, 64, 14, 20] };
export const mostActive = [["so", 312], ["rk", 288], ["lf", 241], ["at", 226], ["nb", 134]] as const;

// ───────── Analytics ─────────
export const analyticsKpis = [
  { label: "Revenue closed, year to date", value: "$2.96M", delta: "+28.4%", deltaTone: "green", hint: "vs 2025" },
  { label: "Average deal size", value: "$43,700", delta: "+9.1%", deltaTone: "green", hint: "vs 2025" },
  { label: "Win rate", value: "31.2%", delta: "+3.1 pts", deltaTone: "green", hint: "vs 2025" },
  { label: "Pipeline coverage, Q1", value: "3.2×", delta: "−0.3×", deltaTone: "red", hint: "target is 3.5×" },
] as const;
export const revenueMonthly = {
  labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  y2026: [182, 196, 210, 205, 231, 248, 240, 262, 281, 276, 304, 322], // $K, sums to 2,957
  y2025: [150, 158, 170, 176, 181, 190, 198, 204, 212, 220, 231, 240],
};
export const winLoss = {
  won: { count: 67, reasons: [["Ease of use", 38], ["Real-time collaboration", 29], ["Integrations", 18]] },
  lost: { count: 147, reasons: [["Price", 34], ["No decision / timing", 31], ["Chose a competitor", 22]] },
} as const;
export const funnel = [
  { stage: "Lead", count: 1148 }, { stage: "Qualified", count: 551, rate: 48 }, { stage: "Demo", count: 391, rate: 71 },
  { stage: "Proposal", count: 203, rate: 52, biggestDrop: true }, { stage: "Negotiation", count: 158, rate: 78 }, { stage: "Won", count: 136, rate: 86 },
] as const;
export const leadSources = [
  { source: "Inbound", pct: 34, color: "var(--m1)" }, { source: "Outbound", pct: 24, color: "var(--m2)" }, { source: "Referrals", pct: 18, color: "var(--m3)" },
  { source: "Events", pct: 14, color: "var(--m4)" }, { source: "Partners", pct: 10, color: "var(--m5)" },
]; // 412 new deals

// ───────── Workflows ─────────
export const workflow = {
  id: "hand-off-won-deals", name: "Hand off won deals to Customer Success", version: 7, edited: "2h ago by Rhea", runs: 1204, success: 99.2, thisWeek: 6,
  nodes: [
    { id: "n1", kind: "trigger", title: "Deal stage changes to Won", sub: "Pipeline: New business" },
    { id: "n2", kind: "action", title: "Create onboarding project", sub: "Enterprise template · 14 tasks" },
    { id: "n3", kind: "condition", title: "Deal value is greater than $50,000", sub: "62% of runs take the Yes path" },
    { id: "n4", kind: "action", branch: "yes", title: "Assign a CSM by round robin", sub: "Enterprise CS team · 4 people" },
    { id: "n5", kind: "slack", branch: "yes", title: "Post to #wins", sub: "“[Deal] closed by [Owner] 🎉”" },
    { id: "n6", kind: "email", branch: "no", title: "Start “Welcome to Loomhaus”", sub: "Sequence · 4 emails over 14 days" },
    { id: "n7", kind: "wait", branch: "no", title: "Wait 3 business days" },
    { id: "n8", kind: "task", branch: "no", title: "Create task: kickoff call", sub: "Deal owner · due in 2 days" },
  ],
  split: { yes: 74, no: 45 },
  recentRuns: [
    { ok: true, label: "Quillon Robotics · $36K", meta: "No · 9:41" },
    { ok: true, label: "Granite Legal · $58K", meta: "Yes · Dec 3" },
    { ok: true, label: "Harbor & Vine · $31K", meta: "No · Dec 1" },
    { ok: false, label: "Elmstead · $72K", meta: "Slack auth expired" },
  ],
};

// ───────── Keel AI ─────────
export const chatHistory = {
  today: ["Deals at risk this month", "Follow-up for Tidewater"],
  week: ["Q4 forecast by rep", "Champions who changed jobs", "ROI summary for Brightwell", "Lost deal patterns, 2026"],
};
export const assistantDemo = {
  question: "Which deals are most at risk of slipping this month, and what should I do about each?",
  searched: "Searched 84 open deals, 312 emails and 41 meetings · 4s",
  answer: "Three deals worth $384K are likely to slip past December. All three have gone quiet after a buyer raised a question that nobody has answered yet.",
  rows: [
    { dealId: "d-brightwell", signal: "DPA questions open 9 days", risk: "Medium", action: "Book call" },
    { dealId: "d-tidewater", signal: "SOC 2 request unanswered", risk: "High", action: "Send report" },
    { dealId: "d-solace", signal: "No exec sponsor identified", risk: "Medium", action: "Find sponsor" },
  ],
  followups: ["Draft email to Grace with SOC 2 attached", "Confirm Wed call with Brightwell", "Reassign Tidewater to me until Tuesday"],
  sources: "3 deals · 7 emails · 2 meetings",
};

// ───────── Settings · Data ─────────
export const storage = {
  used: 18.8, total: 20, pct: 94,
  modules: [
    { name: "Email attachments", size: 7.4, items: 48210, share: 39, growth: "+0.6 GB", hot: true, color: "var(--m1)" },
    { name: "Files & documents", size: 4.6, items: 9842, share: 24, growth: "+0.3 GB", color: "var(--m2)" },
    { name: "Call recordings", size: 3.9, items: 1316, share: 21, growth: "+0.5 GB", hot: true, color: "var(--m3)" },
    { name: "Contacts & companies", size: 1.3, items: 3030, share: 7, growth: "+0.1 GB", color: "var(--m4)" },
    { name: "Deals & activity", size: 0.9, items: 22604, share: 5, growth: "+0.1 GB", color: "var(--m5)" },
    { name: "Other", size: 0.7, items: null, share: 4, growth: "0.0 GB", color: "var(--m6)" },
  ], // sizes sum to 18.8
  cleanup: { total: 6.2, text: "2.8 GB of duplicate attachments, 2.1 GB of recordings older than 18 months, and 1.3 GB already in the recycle bin." },
};
export const retention = [
  { name: "Recycle bin", text: "Permanently delete records 30 days after they’re deleted", value: "30 days", on: true },
  { name: "Call recordings", text: "Keep transcripts and AI summaries; delete audio after the period", value: "18 months", on: true },
  { name: "Email attachments", text: "Archive attachments on closed deals to cold storage", value: "After 12 months", on: false },
  { name: "GDPR erasure requests", text: "Delete a contact and all linked activity within 72 hours of a request", value: "Always on", locked: true },
];
