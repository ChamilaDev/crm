// Demo "session": a flag in the browser so the app opens on /login until you sign in.
// Not authentication: nothing is checked or sent anywhere.
const KEY = "keel-signed-in"

export function isSignedIn(): boolean {
  try {
    return localStorage.getItem(KEY) === "1" || sessionStorage.getItem(KEY) === "1"
  } catch {
    return false
  }
}

/** `remember` keeps the flag across browser restarts ("Keep me signed in"); otherwise it lasts for the tab. */
export function signIn(remember: boolean) {
  try {
    signOut()
    ;(remember ? localStorage : sessionStorage).setItem(KEY, "1")
  } catch {
    // Storage unavailable (private mode): the session just won't persist.
  }
}

export function signOut() {
  try {
    localStorage.removeItem(KEY)
    sessionStorage.removeItem(KEY)
  } catch {
    // ignore
  }
}
