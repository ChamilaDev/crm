// Light / dark theme. Sets `.dark` on <html>, remembers the choice in localStorage, defaults to the system setting.
import { useSyncExternalStore } from "react";

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "keel-theme";

const media = () => window.matchMedia("(prefers-color-scheme: dark)");
const listeners = new Set<() => void>();

function readPreference(): ThemePreference {
  try {
    const v = localStorage.getItem(THEME_STORAGE_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

let preference: ThemePreference = typeof window === "undefined" ? "system" : readPreference();

const resolve = (p: ThemePreference): ResolvedTheme => (p === "system" ? (media().matches ? "dark" : "light") : p);

function apply() {
  const resolved = resolve(preference);
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;
  listeners.forEach((l) => l());
}

export function getTheme(): { preference: ThemePreference; resolved: ResolvedTheme } {
  return { preference, resolved: resolve(preference) };
}

export function setTheme(next: ThemePreference) {
  preference = next;
  try {
    if (next === "system") localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    /* storage unavailable: keep in memory only */
  }
  apply();
}

/** The top-bar moon/sun button: flip whatever is showing now and remember it. */
export function toggleTheme() {
  setTheme(resolve(preference) === "dark" ? "light" : "dark");
}

let initialised = false;
/** Call once before rendering. Applies the theme and follows OS changes while the preference is "system". */
export function initTheme() {
  if (initialised) return;
  initialised = true;
  apply();
  media().addEventListener("change", () => {
    if (preference === "system") apply();
  });
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

// useSyncExternalStore needs a stable snapshot, so expose primitives and rebuild the object in the hook.
const getPreferenceSnapshot = () => preference;
const getResolvedSnapshot = () => resolve(preference);

export function useTheme() {
  const pref = useSyncExternalStore(subscribe, getPreferenceSnapshot, () => "system" as const);
  const resolved = useSyncExternalStore(subscribe, getResolvedSnapshot, () => "light" as const);
  return { preference: pref, resolved, setTheme, toggleTheme };
}
