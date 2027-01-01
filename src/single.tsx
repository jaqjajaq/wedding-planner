// The single-file demo: the site and the planner in one page. It has no server, so the lock is only for show.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { unlocked } from './access'
import { App } from './App'
import './index.css'
import { Landing } from './pages/Landing'
import { Site, useHash } from './Site'
import { loadData } from './store'

function Demo() {
  const { page } = useHash()
  if (['', 'home', 'checkout', 'access'].includes(page)) return <Site />
  return unlocked() ? <App /> : <Landing />
}

void loadData().finally(() => {
  createRoot(document.getElementById('root')!).render(<StrictMode><Demo /></StrictMode>)
})
