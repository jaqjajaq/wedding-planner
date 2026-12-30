import Dexie, { type EntityTable } from 'dexie'
import { useSyncExternalStore } from 'react'
import { migrate } from './migrate'
import { dataSchema, type Data, type ListKey } from './model'
import { sampleData } from './seed'

// All storage lives in this file, so a backend can replace it later.
const db = new Dexie('wedding-planner') as Dexie & { docs: EntityTable<{ id: string; data: unknown }, 'id'> }
db.version(1).stores({ docs: 'id' })
// entries from earlier prototypes are left untouched under their old keys
const KEY = 'main-v3'

let state: { data: Data; saveError: boolean } = { data: sampleData(), saveError: false }
const listeners = new Set<() => void>()
const emit = (next: Partial<typeof state>) => {
  state = { ...state, ...next }
  listeners.forEach((listener) => listener())
}
const save = (data: Data) =>
  db.docs.put({ id: KEY, data }).then(
    () => state.saveError && emit({ saveError: false }),
    () => emit({ saveError: true }),
  )

export async function loadData() {
  try {
    const saved = await Promise.race([
      db.docs.get(KEY),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('storage timeout')), 2000)),
    ])
    const parsed = dataSchema.safeParse(migrate(saved?.data))
    if (parsed.success) return emit({ data: parsed.data })
    // first run of this version: keep the guests, seating, wedding details and schedule from the last one
    const old = (await db.docs.get('main-v2'))?.data as Partial<Data> | undefined
    if (!old) return
    const carried = dataSchema.safeParse({ ...state.data, wedding: old.wedding, guests: old.guests, tables: old.tables, schedule: old.schedule })
    if (carried.success) update(() => carried.data)
  } catch {
    emit({ saveError: true })
  }
}

export function update(change: (data: Data) => Data) {
  emit({ data: change(state.data) })
  void save(state.data)
}

export const useStore = () =>
  useSyncExternalStore(
    (listener) => (listeners.add(listener), () => listeners.delete(listener)),
    () => state,
  )

type Row<K extends ListKey> = Data[K][number]

export const upsert = <K extends ListKey>(key: K, row: Row<K>) =>
  update((d) => {
    const rows = d[key] as Row<K>[]
    const exists = rows.some((r) => r.id === row.id)
    return { ...d, [key]: exists ? rows.map((r) => (r.id === row.id ? row : r)) : [...rows, row] }
  })

export const remove = (key: ListKey, id: string) =>
  update((d) => ({
    ...d,
    [key]: (d[key] as { id: string }[]).filter((r) => r.id !== id),
    // unseat guests from a removed table
    ...(key === 'tables' && { guests: d.guests.map((g) => (g.tableId === id ? { ...g, tableId: '' } : g)) }),
  }))

const patcher = <K extends 'tasks' | 'vendors' | 'sections'>(key: K) => (id: string, patch: Partial<Data[K][number]>) =>
  update((d) => ({ ...d, [key]: d[key].map((row) => (row.id === id ? { ...row, ...patch } : row)) }))
export const updateTask = patcher('tasks')
export const updateVendor = patcher('vendors')
export const updateSection = patcher('sections')
