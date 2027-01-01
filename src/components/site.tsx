import type { ReactNode } from 'react'
import { AMOUNT } from '../price'

// Shared by the landing page, checkout and access page.
export const PRICE = `₱${AMOUNT}`

export const linkButton = (variant: 'primary' | 'secondary' | 'ghost') =>
  `inline-flex h-11 items-center justify-center rounded-lg px-5 font-medium outline-offset-2 focus-visible:outline-2 focus-visible:outline-emerald-600 ${
    { primary: 'bg-emerald-700 text-white hover:bg-emerald-800', secondary: 'border border-stone-300 bg-white hover:bg-stone-100', ghost: 'text-stone-600 hover:bg-stone-200/70' }[variant]
  }`

export function SiteHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="border-b border-stone-200">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8">
        <a href="#home" className="text-xl font-extrabold tracking-tight">Bloom</a>
        {children}
      </div>
    </header>
  )
}
