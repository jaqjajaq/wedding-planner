// Remembers that this browser was given access, so the site can link to the planner. It protects nothing:
// middleware.ts checks the cookie set by api/verify-access. Only the single-file demo locks with this.
const KEY = 'bloom-access'
let granted = false

export function unlock(token: string) {
  granted = true
  try { localStorage.setItem(KEY, token) } catch { /* storage blocked: access lasts until the page closes */ }
}

// `pnpm dev` has no server to check links, so it always shows the planner link.
export function unlocked() {
  if (import.meta.env.DEV || granted) return true
  try { return !!localStorage.getItem(KEY) } catch { return false }
}
