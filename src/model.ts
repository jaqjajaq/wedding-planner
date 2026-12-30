import { z } from 'zod'

const text = z.string()
const amount = z.number({ error: 'Enter a number' }).min(0, 'Cannot be negative')
const count = amount.int('Whole numbers only')
const required = text.trim().min(1, 'Required')

export const RESPONSES = ['pending', 'yes', 'no'] as const
export const CURRENCIES = ['PHP', 'USD', 'EUR', 'GBP'] as const
export const TASK_TYPES = ['simple', 'setting', 'guests', 'schedule'] as const
export const STATUSES = ['todo', 'doing', 'done'] as const

export const guestSchema = z.object({
  id: text, firstNames: required, lastName: text, email: text, invitedBy: text,
  response: z.enum(RESPONSES), adults: count, children: count, dietary: text,
  tableId: text, saveTheDate: z.boolean(), invited: z.boolean(), thankYou: z.boolean(), notes: text,
})
export const tableSchema = z.object({ id: text, name: required, seats: count.min(1, 'At least 1') })
export const paymentSchema = z.object({ id: text, amount, date: text })
export const vendorSchema = z.object({
  id: text, sectionId: text, name: required, chosen: z.boolean(),
  pricing: z.enum(['flat', 'per_guest']), price: amount, contact: text, phone: text,
})
export const taskSchema = z.object({
  id: text, sectionId: text, title: required, type: z.enum(TASK_TYPES), status: z.enum(STATUSES), due: text, notes: text,
  checklist: z.array(z.object({ id: text, text, done: z.boolean() })),
  setting: z.enum(['', 'date', 'budget']),
  page: z.enum(['', 'seating']),
})
/** A section is a vendor category. The general one has tasks only (hasVendors false). */
export const sectionSchema = z.object({ id: text, name: required, icon: text, color: text, budget: amount, hasVendors: z.boolean(), payments: z.array(paymentSchema) })
export const scheduleSchema = z.object({ id: text, time: text, item: required, notes: text })
export const weddingSchema = z.object({ names: required, date: text, budget: amount, currency: z.enum(CURRENCIES) })

export const dataSchema = z.object({
  version: z.literal(3),
  wedding: weddingSchema,
  guests: z.array(guestSchema),
  tables: z.array(tableSchema),
  sections: z.array(sectionSchema),
  tasks: z.array(taskSchema),
  vendors: z.array(vendorSchema),
  schedule: z.array(scheduleSchema),
})

export type Guest = z.infer<typeof guestSchema>
export type Table = z.infer<typeof tableSchema>
export type Vendor = z.infer<typeof vendorSchema>
export type Payment = z.infer<typeof paymentSchema>
export type Task = z.infer<typeof taskSchema>
export type Section = z.infer<typeof sectionSchema>
export type ScheduleItem = z.infer<typeof scheduleSchema>
export type Wedding = z.infer<typeof weddingSchema>
export type Data = z.infer<typeof dataSchema>
export type ListKey = 'guests' | 'tables' | 'sections' | 'tasks' | 'vendors' | 'schedule'

export const newId = () => Math.random().toString(36).slice(2, 10)

export const blankTask = (sectionId: string, patch: Partial<Task> = {}): Task => ({
  id: newId(), sectionId, title: '', type: 'simple', status: 'todo', due: '', notes: '', checklist: [], setting: '', page: '', ...patch,
})
export const blankVendor = (sectionId: string, patch: Partial<Vendor> = {}): Vendor => ({
  id: newId(), sectionId, name: '', chosen: false, pricing: 'flat', price: 0, contact: '', phone: '', ...patch,
})

// ---- derived values: every total in the app comes from here ----

export const partySize = (g: Guest) => g.adults + g.children
const sum = <T,>(rows: T[], of: (row: T) => number) => rows.reduce((total, row) => total + of(row), 0)

export function headcount(guests: Guest[]) {
  const by = (r: Guest['response']) => sum(guests.filter((g) => g.response === r), partySize)
  const confirmed = by('yes')
  const pending = by('pending')
  return { confirmed, pending, declined: by('no'), expected: confirmed + pending }
}

export const seatsTaken = (guests: Guest[], tableId: string) =>
  sum(guests.filter((g) => g.tableId === tableId && g.response !== 'no'), partySize)

export const quote = (v: Vendor, expectedGuests: number) => v.price * (v.pricing === 'per_guest' ? expectedGuests : 1)

/** One category's money. Payments belong to the category and come off the chosen vendor's fee. */
export function sectionMoney(data: Data, section: Section) {
  const chosen = data.vendors.find((v) => v.sectionId === section.id && v.chosen)
  const cost = chosen ? quote(chosen, headcount(data.guests).expected) : 0
  const paid = sum(section.payments, (p) => p.amount)
  return { chosen, cost, paid, balance: chosen ? cost - paid : 0 }
}

export function budgetSummary(data: Data) {
  const money = data.sections.map((s) => sectionMoney(data, s))
  const allocated = sum(data.sections.filter((s) => s.hasVendors), (s) => s.budget)
  return {
    total: data.wedding.budget, allocated,
    agreed: sum(money, (m) => m.cost), paid: sum(money, (m) => m.paid), outstanding: sum(money, (m) => m.balance),
    unallocated: data.wedding.budget - allocated,
  }
}

/** What is still owed to each chosen vendor, largest first. */
export const balances = (data: Data) =>
  data.sections
    .map((section) => ({ section, ...sectionMoney(data, section) }))
    .filter((row) => row.balance > 0)
    .sort((a, b) => b.balance - a.balance)
