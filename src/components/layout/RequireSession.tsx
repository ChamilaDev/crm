import { Navigate, Outlet, useLocation } from "react-router-dom"
import { isSignedIn } from "@/lib/session"

/** Sends visitors to /login until they sign in, then back to the page they asked for. */
export function RequireSession() {
  const location = useLocation()
  if (!isSignedIn()) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return <Outlet />
}
