import { useState, type FormEvent } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { ChevronRight, Eye, EyeOff, KeyRound, Sparkles } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { AiMark } from "@/components/common/AiCard"
import { AvatarStack } from "@/components/common/Avatar"
import { CompanyLogo } from "@/components/common/CompanyLogo"
import { Money } from "@/components/common/Money"
import { StageTag, StatusTag } from "@/components/common/StatusTag"
import { KeelMark } from "@/components/layout/Sidebar"
import { demoCredentials, loginStats, providerColors } from "@/data/auth"
import { companyById, contacts, deals, memberById, workspace } from "@/data/mock-data"
import { num } from "@/lib/format"
import { stages } from "@/lib/status"
import { signIn } from "@/lib/session"
import { cn } from "@/lib/utils"

const notInDemo = (what: string) => toast(what, { description: "Not available in the demo. Explore the demo workspace instead." })

function GoogleMark() {
  const c = providerColors.google
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
      <path d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z" fill={c.blue} />
      <path d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z" fill={c.green} />
      <path d="M6.4 14a6 6 0 0 1 0-3.9V7.5H3.1a10 10 0 0 0 0 9z" fill={c.yellow} />
      <path d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.5L6.4 10C7.2 7.7 9.4 5.9 12 5.9z" fill={c.red} />
    </svg>
  )
}

function MicrosoftMark() {
  const c = providerColors.microsoft
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden>
      <path d="M2 2h9.5v9.5H2z" fill={c.red} />
      <path d="M12.5 2H22v9.5h-9.5z" fill={c.green} />
      <path d="M2 12.5h9.5V22H2z" fill={c.blue} />
      <path d="M12.5 12.5H22V22h-9.5z" fill={c.yellow} />
    </svg>
  )
}

/** The floating deal card on the right: Brightwell, the deal that needs a nudge. */
function DealPreview() {
  const deal = deals.find((d) => d.id === "d-brightwell")!
  const company = companyById(deal.companyId)
  const daniel = contacts.find((c) => c.id === "daniel-osei")!
  const people = [memberById("rk"), daniel, memberById("so")]
  const reached = stages.findIndex((s) => s === deal.stage)

  return (
    <div className="mt-9 rounded-lg border border-line bg-panel p-4 shadow-pop">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CompanyLogo name={company.name} color={company.color} />
          <div>
            <p className="text-[12.5px] leading-[18px] font-medium">{deal.name}</p>
            <p className="text-[11.5px] leading-4 text-ink-3">{company.name}</p>
          </div>
        </div>
        <StageTag stage={deal.stage} />
      </div>
      <div className="mt-3.5 flex items-center justify-between">
        <Money value={deal.value} className="text-[22px] leading-8 font-semibold tracking-[-0.03em]" />
        <AvatarStack people={people} />
      </div>
      <div className="mt-3 flex h-1.5 gap-[3px]" role="img" aria-label={`Stage ${reached + 1} of ${stages.length}: ${deal.stage}`}>
        {stages.map((s, i) => (
          <span key={s} className={cn("flex-1 rounded-[3px]", i < reached ? "bg-brand" : "bg-line-2")} />
        ))}
      </div>
      <div className="ai-border mt-3.5 flex items-center gap-2.5 rounded-lg px-3 py-2.5">
        <AiMark size={20} />
        <p className="flex-1 text-[12.5px] leading-[18px]">
          No reply in {deal.quietDays} days. <span className="text-ink-2">Suggest: book a 15-min call with legal.</span>
        </p>
      </div>
    </div>
  )
}

export function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState(demoCredentials.email)
  const [password, setPassword] = useState(demoCredentials.password)
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)

  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? "/"

  // No auth: any sign-in opens the demo workspace (and remembers that in the browser).
  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    signIn(remember)
    navigate(from, { replace: true })
  }

  return (
    <div className="grid min-h-svh bg-bg lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      {/* Left: sign in */}
      <section className="flex flex-col border-line bg-panel px-10 py-8 max-sm:px-5 lg:border-r">
        <header className="flex items-center gap-2.5">
          <KeelMark className="size-7 rounded-md" />
          <span className="text-[17px] font-semibold tracking-[-0.02em]">Keel</span>
          <span className="flex-1" />
          <span className="text-[12.5px] text-ink-3 max-sm:hidden">New to Keel?</span>
          <button type="button" onClick={() => notInDemo("Free trial")} className="text-[12.5px] font-medium text-accent-text hover:underline">
            Start free trial
          </button>
        </header>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[380px]">
            <h1 className="text-[26px] leading-[34px]">Welcome back</h1>
            <p className="mt-1.5 text-ink-2">Sign in to your workspace, or explore a demo with sample data.</p>

            <Link
              to={from}
              replace
              onClick={() => signIn(remember)}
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

            <div className="my-[22px] flex items-center gap-3">
              <hr className="flex-1 border-line" />
              <span className="text-[11.5px] text-ink-3">or sign in with</span>
              <hr className="flex-1 border-line" />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button variant="secondary" className="h-[38px]" onClick={() => notInDemo("Google sign-in")}>
                <GoogleMark /> Google
              </Button>
              <Button variant="secondary" className="h-[38px]" onClick={() => notInDemo("Microsoft sign-in")}>
                <MicrosoftMark /> Microsoft
              </Button>
            </div>

            <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-3.5">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="login-email" className="text-[12.5px] font-medium">Work email</label>
                <Input id="login-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="login-password" className="text-[12.5px] font-medium">Password</label>
                  <button type="button" onClick={() => notInDemo("Password reset")} className="text-[11.5px] font-medium text-accent-text hover:underline">
                    Forgot?
                  </button>
                </div>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    aria-controls="login-password"
                    className="absolute top-1/2 right-1 -translate-y-1/2 text-ink-3"
                  >
                    {showPassword ? <EyeOff /> : <Eye />}
                  </Button>
                </div>
              </div>
              <label className="flex items-center gap-2 text-[12.5px] text-ink-2">
                <Checkbox checked={remember} onCheckedChange={(v) => setRemember(v === true)} />
                Keep me signed in for 30 days
              </label>
              <Button type="submit" className="h-10 text-sm">Sign in</Button>
              <Button type="button" variant="ghost" className="h-9" onClick={() => notInDemo("Single sign-on")}>
                <KeyRound /> Sign in with SSO
              </Button>
            </form>
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-ink-3">
          <span>© 2026 Keel Labs</span>
          <span className="flex items-center gap-4">
            <button type="button" onClick={() => notInDemo("Privacy policy")} className="hover:text-ink-2">Privacy</button>
            <button type="button" onClick={() => notInDemo("Terms")} className="hover:text-ink-2">Terms</button>
            <span>Status · <span className="text-green">All systems normal</span></span>
          </span>
        </footer>
      </section>

      {/* Right: product story. Hidden below 1024px. */}
      <section aria-label="About Keel" className="relative hidden flex-col justify-center overflow-hidden bg-bg px-16 py-14 lg:flex">
        <div aria-hidden className="dot-grid absolute inset-0 bg-size-[22px_22px] opacity-70" />
        <div className="relative max-w-[560px]">
          <StatusTag label="New" variant="outline" className="bg-panel">
            <Sparkles className="size-3 text-accent-text" strokeWidth={1.7} aria-hidden />
            New · Keel AI writes your follow-ups
          </StatusTag>
          <h2 className="mt-[18px] text-[34px] leading-[42px] tracking-[-0.03em]">
            The CRM that tells you
            <br />
            <span className="text-ink-3">what to do next.</span>
          </h2>
          <p className="mt-3.5 max-w-[460px] text-[15px] leading-6 text-ink-2">
            Every email, call and meeting lands on the right record automatically. Keel spots the deals going quiet before your forecast does.
          </p>
          <DealPreview />
          <dl className="mt-8 flex gap-7">
            {loginStats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse">
                <dt className="text-[12.5px] text-ink-3">{s.label}</dt>
                <dd className="kpi">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  )
}
