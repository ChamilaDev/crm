// Scripted Keel AI: canned replies picked by keyword. No model calls.
import { assistantDemo } from "@/data/mock-data"

export type ChatMessage =
  | { id: string; role: "user"; text: string }
  | { id: string; role: "assistant"; kind: "demo" }
  | { id: string; role: "assistant"; kind: "draft" }
  | { id: string; role: "assistant"; kind: "text"; text: string }

export const demoThread: ChatMessage[] = [
  { id: "u1", role: "user", text: assistantDemo.question },
  { id: "a1", role: "assistant", kind: "demo" },
  { id: "u2", role: "user", text: "Draft the email to Grace." },
  { id: "a2", role: "assistant", kind: "draft" },
]

const replies: [RegExp, string][] = [
  [/grace|soc ?2/i, "Done. I’ve drafted a reply to Grace Kim with Loomhaus_SOC2_TypeII_2026.pdf and the October pen-test summary attached. It offers a 20-minute walkthrough with our security lead this week. It’s waiting in your Inbox drafts, so you can review it before it goes out."],
  [/brightwell|wed|daniel|megan/i, "I’ve confirmed Wednesday 9 Dec, 15:00–15:30 UK with Daniel Osei and Megan Abara, and added James Whitlow from Data Protection. The invite includes the DPA redlines and a short agenda covering §4.2 data residency and §7 sub-processor notice."],
  [/reassign|tidewater|lena/i, "Tidewater Energy is now assigned to you until Tuesday 8 Dec, when it goes back to Lena Fischer. I left a note on the deal so Lena can see what changed while she was out."],
  [/forecast|quarter|q4/i, "Your Q4 commit is $545K across 12 deals in Negotiation, with $1.35M more in Demo and Proposal as best case. The three deals at risk this month account for $384K of that, so closing Brightwell and Tidewater matters most."],
]

export function cannedReply(prompt: string): string {
  const hit = replies.find(([re]) => re.test(prompt))
  return hit
    ? hit[1]
    : "Here’s what I found. I looked across your open deals, recent emails and meetings, and nothing urgent stands out for that yet. Try asking about a specific account, a deal stage or a teammate, and I’ll dig in."
}

export const suggestions = assistantDemo.followups
