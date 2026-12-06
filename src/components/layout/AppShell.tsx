import { useEffect, useState } from "react"
import { Outlet } from "react-router-dom"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { useLayoutMode } from "@/lib/use-media-query"
import { cn } from "@/lib/utils"
import { CommandMenu } from "./CommandMenu"
import { Sidebar } from "./Sidebar"
import { TopBar } from "./TopBar"

/**
 * Sidebar on the app background + ONE inset panel (TopBar + routed page).
 * ≥1280px: full sidebar, toggle collapses it to the rail.
 * 768–1279px: 56px icon rail, toggle expands it.
 * <768px: no sidebar; toggle opens it in a Sheet.
 */
export function AppShell() {
  const mode = useLayoutMode()
  // A manual toggle only applies to the breakpoint it was made at, so resizing returns to the default.
  const [override, setOverride] = useState<{ mode: typeof mode; rail: boolean } | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  const rail = override?.mode === mode ? override.rail : mode === "compact"
  const phone = mode === "phone"

  // ⌘K / Ctrl+K opens the palette anywhere in the app.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setSearchOpen((o) => !o)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const toggleSidebar = () => (phone ? setSheetOpen(true) : setOverride({ mode, rail: !rail }))
  const openSearch = () => {
    setSheetOpen(false)
    setSearchOpen(true)
  }

  return (
    <div className="flex h-svh overflow-hidden bg-bg">
      {!phone && (
        <aside className="shrink-0">
          <Sidebar rail={rail} onOpenSearch={openSearch} />
        </aside>
      )}

      {phone && (
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetContent side="left" showCloseButton={false} className="w-60 max-w-60 gap-0 border-line bg-bg p-0 sm:max-w-60">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <SheetDescription className="sr-only">Pages, records and your account</SheetDescription>
            <Sidebar onOpenSearch={openSearch} onNavigate={() => setSheetOpen(false)} />
          </SheetContent>
        </Sheet>
      )}

      <div
        className={cn(
          "relative my-2 mr-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-line bg-panel shadow-xs",
          phone && "ml-2",
        )}
      >
        <TopBar onToggleSidebar={toggleSidebar} sidebarExpanded={phone ? sheetOpen : !rail} onOpenSearch={openSearch} />
        <div className="min-h-0 flex-1 overflow-y-auto">
          <Outlet />
        </div>
      </div>

      <CommandMenu open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  )
}
