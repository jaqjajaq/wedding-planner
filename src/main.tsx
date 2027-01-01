// The public site: landing, checkout and access. Nothing from the planner may be imported here.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { Site } from './Site'

createRoot(document.getElementById('root')!).render(<StrictMode><Site /></StrictMode>)
