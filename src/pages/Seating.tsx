import { DndContext, KeyboardSensor, TouchSensor, MouseSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { GripVertical, Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import { RecordDialog } from '../components/RecordDialog'
import { Badge, Button, Card, cn, Select, type Option } from '../components/ui'
import { newId, partySize, seatsTaken, tableSchema, type Guest, type Table } from '../model'
import { remove, upsert, useStore } from '../store'


function Party({ guest, options }: { guest: Guest; options: Option[] }) {
  const { setNodeRef, listeners, attributes, transform, isDragging } = useDraggable({ id: guest.id })
  return (
    <li
      ref={setNodeRef}
      style={transform ? { transform: `translate(${transform.x}px, ${transform.y}px)` } : undefined}
      className={cn('flex items-center gap-2 rounded-lg border border-stone-200 bg-white p-1.5', isDragging && 'relative z-30 shadow-lg')}
    >
      <button type="button" {...listeners} {...attributes} aria-label={`Drag ${guest.firstNames}`} className="cursor-grab touch-none text-stone-400">
        <GripVertical className="size-4" />
      </button>
      <span className="min-w-0 flex-1 truncate text-sm">
        {guest.firstNames} {guest.lastName} <span className="text-stone-500">({partySize(guest)})</span>
        {guest.response === 'pending' && <span className="ml-1 text-xs text-amber-700">waiting</span>}
      </span>
      <Select label={`Table for ${guest.firstNames}`} className="h-7 w-28 px-2 text-xs" value={guest.tableId} onChange={(tableId) => upsert('guests', { ...guest, tableId })} options={options} />
    </li>
  )
}

function Zone({ id, title, badge, action, guests, options }: { id: string; title: string; badge: React.ReactNode; action?: React.ReactNode; guests: Guest[]; options: Option[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: id || 'unseated' })
  return (
    <div ref={setNodeRef}>
      <Card className={cn('h-full', isOver && 'border-emerald-500 bg-emerald-50')}>
        <div className="mb-2 flex items-center gap-2">
          <h3 className="font-semibold">{title}</h3>
          {badge}
          <span className="ml-auto">{action}</span>
        </div>
        <ul className="min-h-12 space-y-1.5">
          {guests.map((g) => <Party key={g.id} guest={g} options={options} />)}
          {guests.length === 0 && <li className="py-2 text-center text-sm text-stone-400">Drop guests here</li>}
        </ul>
      </Card>
    </div>
  )
}

export function Seating() {
  const { data } = useStore()
  const [editing, setEditing] = useState<Table>()
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
    useSensor(KeyboardSensor),
  )
  const seatable = data.guests.filter((g) => g.response !== 'no')
  const unseated = seatable.filter((g) => !data.tables.some((t) => t.id === g.tableId))
  const options = [{ value: '', label: 'None' }, ...data.tables.map((t) => ({ value: t.id, label: t.name }))]

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    const guest = data.guests.find((g) => g.id === active.id)
    if (guest && over) upsert('guests', { ...guest, tableId: over.id === 'unseated' ? '' : String(over.id) })
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-stone-600">Drag a party to a table, or use its menu. Declined guests are left out.</p>
        <Button onClick={() => setEditing({ id: newId(), name: `Table ${data.tables.length}`, seats: 10 })}>
          <Plus className="size-4" /> Add table
        </Button>
      </div>
      <DndContext sensors={sensors} onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2 xl:grid-cols-3">
          <Zone id="" title="Not seated" badge={<Badge tone={unseated.length ? 'warn' : 'good'}>{unseated.reduce((n, g) => n + partySize(g), 0)} people</Badge>} guests={unseated} options={options} />
          {data.tables.map((t) => {
            const taken = seatsTaken(data.guests, t.id)
            return (
              <Zone
                key={t.id}
                id={t.id}
                title={t.name}
                badge={<Badge tone={taken > t.seats ? 'bad' : taken === t.seats ? 'good' : 'neutral'}>{taken} / {t.seats}{taken > t.seats && ' over'}</Badge>}
                action={<Button variant="ghost" size="icon" aria-label={`Edit ${t.name}`} onClick={() => setEditing(t)}><Pencil className="size-3.5" /></Button>}
                guests={seatable.filter((g) => g.tableId === t.id)}
                options={options}
              />
            )
          })}
        </div>
      </DndContext>
      {editing && (
        <RecordDialog
          title={data.tables.some((t) => t.id === editing.id) ? 'Edit table' : 'Add table'}
          schema={tableSchema}
          fields={[{ name: 'name', label: 'Name' }, { name: 'seats', label: 'Seats', type: 'number' }]}
          record={editing}
          onSave={(t) => upsert('tables', t)}
          onDelete={data.tables.some((t) => t.id === editing.id) ? () => remove('tables', editing.id) : undefined}
          onClose={() => setEditing(undefined)}
        />
      )}
    </div>
  )
}
