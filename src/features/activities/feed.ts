// The activity feed in the design: today (Sun 6 Dec) and Saturday.
export type ActivityType = "Emails" | "Calls" | "Meetings" | "Deal changes" | "Notes" | "Tasks"

type Base = { id: string; time: string; type: ActivityType; /** Team member who did it; undefined for Keel AI. */ member?: string }

export type Activity = Base &
  (
    | { kind: "won"; deal: string; company: string; value: number; cycle: number }
    | { kind: "email"; from: string; fromInitials: string; fromTone: 1; to: string; subject: string; quote: string }
    | { kind: "call"; contact: string; company: string; elapsed: number; length: number }
    | { kind: "stage"; deal: string; stage: "Proposal"; detail: string }
    | { kind: "ai-tasks"; source: string; tasks: string[] }
    | { kind: "note"; record: string; text: string }
    | { kind: "lost"; deal: string; company: string; reason: string }
  )

export type Day = { id: string; label: string; total: number; items: Activity[] }

export const feed: Day[] = [
  {
    id: "today",
    label: "Today · Sunday 6 Dec",
    total: 18,
    items: [
      { id: "a1", kind: "won", time: "9:41", type: "Deal changes", member: "so", deal: "Pilot to annual", company: "Quillon Robotics", value: 36000, cycle: 41 },
      { id: "a2", kind: "email", time: "8:12", type: "Emails", member: "rk", from: "Daniel Osei", fromInitials: "DO", fromTone: 1, to: "Rhea Kapoor", subject: "Re: Order form v3", quote: "Thanks Rhea, the seat count looks right. Megan has two comments on the DPA…" },
      { id: "a3", kind: "call", time: "8:05", type: "Calls", member: "lf", contact: "Liam Carter", company: "Cobalt Freight", elapsed: 108, length: 860 },
      { id: "a4", kind: "stage", time: "7:58", type: "Deal changes", member: "rk", deal: "Campus licence", stage: "Proposal", detail: "Pinecrest University · $210,000 · close date set to Dec 31" },
      { id: "a5", kind: "ai-tasks", time: "7:02", type: "Tasks", source: "Pinecrest · prep notes", tasks: ["Confirm SSO requirements", "Send data residency doc", "Invite CIO to sandbox"] },
    ],
  },
  {
    id: "sat",
    label: "Saturday · 5 Dec",
    total: 6,
    items: [
      { id: "a6", kind: "note", time: "16:20", type: "Notes", member: "at", record: "Atlas Studio", text: "Hana confirmed budget for 40 motion seats. Wants pricing before her Thursday planning meeting." },
      { id: "a7", kind: "lost", time: "11:05", type: "Deal changes", member: "mr", deal: "Studio seats", company: "Fernhill Press", reason: "Reason: chose a competitor on price · $26,000" },
    ],
  },
]

/** Heights of the waveform bars (from the design), 44 bars 5px apart. */
export const waveform = [6, 12, 18, 8, 14, 4, 10, 20, 12, 6, 16, 8, 12, 4, 18, 10, 6, 14, 8, 16, 6, 12, 20, 10, 4, 14, 8, 18, 6, 12, 16, 8, 10, 4, 14, 20, 6, 12, 8, 16, 10, 6, 14, 8]
