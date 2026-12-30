import type { Wedding } from './model'

export const money = (value: number, currency: Wedding['currency']) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(value)

export const today = () => {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export const daysUntil = (date: string) => Math.round((Date.parse(date) - Date.parse(today())) / 86400000)

export const shortDate = (date: string) =>
  date ? new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'No date'
