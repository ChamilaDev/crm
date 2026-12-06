import { useSyncExternalStore } from "react"

/** True while the media query matches. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query)
      m.addEventListener("change", cb)
      return () => m.removeEventListener("change", cb)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

/** Keel breakpoints: phone (<768, sidebar in a Sheet), compact (<1280, icon rail), wide. */
export function useLayoutMode(): "phone" | "compact" | "wide" {
  const md = useMediaQuery("(min-width: 768px)")
  const xl = useMediaQuery("(min-width: 1280px)")
  return !md ? "phone" : !xl ? "compact" : "wide"
}
