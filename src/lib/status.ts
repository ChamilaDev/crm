// Keel status tones.
// StatusTag = soft tinted pill, 6px dot, 6px radius, 12px/500. Classes map to tokens in globals.css.

export type Tone = "green" | "amber" | "red" | "blue" | "violet" | "accent" | "grey";

export const toneClasses: Record<Tone, string> = {
  green: "bg-green-bg text-green",
  amber: "bg-amber-bg text-amber",
  red: "bg-red-bg text-red",
  blue: "bg-blue-bg text-blue",
  violet: "bg-violet-bg text-violet",
  accent: "bg-accent-soft text-accent-text",
  grey: "bg-grey-bg text-grey",
};

export const tones: Tone[] = ["green", "amber", "red", "blue", "violet", "accent", "grey"];

/** Solid fill for meters, dots and bars, by tone. */
export const toneFill: Record<Tone, string> = {
  green: "bg-green",
  amber: "bg-amber",
  red: "bg-red",
  blue: "bg-blue",
  violet: "bg-violet",
  accent: "bg-brand",
  grey: "bg-ink-4",
};

/** CSS colour for SVG strokes and inline styles, by tone. */
export const toneVar: Record<Tone, string> = {
  green: "var(--green)",
  amber: "var(--amber)",
  red: "var(--red)",
  blue: "var(--blue)",
  violet: "var(--violet)",
  accent: "var(--accent-brand)",
  grey: "var(--ink-4)",
};

export type Stage = "Lead" | "Qualified" | "Demo" | "Proposal" | "Negotiation" | "Won" | "Lost";
/** Stages on the open pipeline board (Won and Lost are closed). */
export type OpenStage = Exclude<Stage, "Won" | "Lost">;
export const stages: OpenStage[] = ["Lead", "Qualified", "Demo", "Proposal", "Negotiation"];
export const stageProbability: Record<Stage, number> = { Lead: 10, Qualified: 25, Demo: 40, Proposal: 60, Negotiation: 80, Won: 100, Lost: 0 };
/** CSS colour (token) for the stage dot / bar. */
export const stageColor: Record<Stage, string> = {
  Lead: "var(--m6)", Qualified: "var(--m2)", Demo: "var(--violet)", Proposal: "var(--m4)",
  Negotiation: "var(--accent-brand)", Won: "var(--green)", Lost: "var(--red)",
};

// One map for every status word in the product, so a label always gets the same tone.
export const statusTone: Record<string, Tone> = {
  // deal stages
  Lead: "grey", Qualified: "blue", Demo: "violet", Proposal: "amber", Negotiation: "accent", Won: "green", Lost: "red",
  // lifecycle
  Customer: "green", Opportunity: "accent",
  // company health
  Healthy: "green", Watch: "amber", "At risk": "red", New: "blue", Cold: "grey",
  // deal flags / signals
  Hot: "green", Upsell: "green", Inbound: "blue", Prep: "blue", "Buying signal": "green",
  // tasks
  Overdue: "red", Done: "grey",
  // rsvp
  Yes: "green", Maybe: "amber", No: "red",
  // risk
  High: "red", Medium: "amber", Low: "grey",
  // buying roles
  Blocker: "amber",
  // misc
  Strong: "green", Selected: "accent", "Always on": "green",
};

/** "Quiet 9d"-style flags: amber under 9 days, red from 9 (matches the Home and Deals designs). */
export const quietTone = (days: number): Tone => (days >= 9 ? "red" : "amber");

export const toneFor = (label: string): Tone => statusTone[label] ?? "grey";

// Avatar colour pairs (bg/text) — 8 soft tones, light + dark live in globals.css as --av-N-bg / --av-N-fg.
export type AvatarTone = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export const avatarStyle = (t: AvatarTone) => ({ background: `var(--av-${t}-bg)`, color: `var(--av-${t}-fg)` });

export const priorityColor = { Urgent: "var(--red)", High: "var(--amber)", Medium: "var(--blue)", Low: "var(--ink-4)" } as const;
export type Priority = keyof typeof priorityColor;
