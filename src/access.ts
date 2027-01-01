// Whether this browser may open the planner. The access page saves the token after the server accepts it.
// This only hides the planner in the browser; someone using developer tools can get around it.
const KEY = 'bloom-access'
let granted = false

export function unlock(token: string) {
  granted = true
  try { localStorage.setItem(KEY, token) } catch { /* storage blocked: access lasts until the page closes */ }
}

// `pnpm dev` has no server to check links, so it is always open.
export function unlocked() {
  if (import.meta.env.DEV || granted) return true
  try { return !!localStorage.getItem(KEY) } catch { return false }
}
