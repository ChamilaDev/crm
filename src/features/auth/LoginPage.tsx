// Placeholder until this screen is built. See SCREENS.md. No app shell on this route.
import { Link } from "react-router-dom"
import { ChevronRight } from "lucide-react"
import { AiMark } from "@/components/common/AiCard"
import { KeelMark } from "@/components/layout/Sidebar"
import { workspace } from "@/data/mock-data"
import { num } from "@/lib/format"

export function LoginPage() {
  return (
    <div className="flex min-h-svh flex-col bg-panel">
      <header className="flex items-center gap-2.5 px-8 py-6">
        <KeelMark />
        <span className="text-[17px] font-semibold tracking-[-0.02em]">Keel</span>
      </header>
      <main className="flex flex-1 items-center justify-center px-6 pb-16">
        <div className="w-full max-w-[380px]">
          <h1 className="text-[26px] leading-[34px]">Welcome back</h1>
          <p className="mt-1.5 text-ink-2">Sign in to your workspace, or explore a demo with sample data.</p>
          <Link
            to="/"
            className="mt-7 flex items-center gap-3 rounded-lg border border-accent-line bg-accent-soft p-3.5 transition-colors hover:border-brand"
          >
            <AiMark className="size-9 rounded-[10px] [&_svg]:size-[18px]" />
            <span className="min-w-0 flex-1">
              <span className="block font-medium text-ink">Explore the demo workspace</span>
              <span className="block text-[11.5px] leading-4 text-ink-2">
                {workspace.name} · {num(workspace.counts.contacts)} contacts · {workspace.counts.deals} open deals · no sign-up
              </span>
            </span>
            <ChevronRight className="size-4 text-accent-text" strokeWidth={1.7} aria-hidden />
          </Link>
          <p className="mt-6 text-center text-[12.5px] text-ink-3">The full sign-in form arrives with the Sign in screen.</p>
        </div>
      </main>
    </div>
  )
}
