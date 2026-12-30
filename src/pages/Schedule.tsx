import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DataTable, type Columns } from '../components/DataTable'
import { RecordDialog } from '../components/RecordDialog'
import { Button } from '../components/ui'
import { newId, scheduleSchema, type ScheduleItem } from '../model'
import { remove, upsert, useStore } from '../store'

const columns: Columns<ScheduleItem> = [
  { accessorKey: 'time', header: 'Time' },
  { accessorKey: 'item', header: 'What happens' },
  { accessorKey: 'notes', header: 'Notes' },
]

export function Schedule() {
  const { data } = useStore()
  const [editing, setEditing] = useState<ScheduleItem>()
  const rows = useMemo(() => [...data.schedule].sort((a, b) => a.time.localeCompare(b.time)), [data.schedule])
  const exists = !!editing && data.schedule.some((s) => s.id === editing.id)

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">Wedding day schedule</h1>
      <DataTable
        data={rows}
        columns={columns}
        onRowClick={setEditing}
        empty="Nothing scheduled yet."
        search="Search the schedule"
        toolbar={<Button className="ml-auto" onClick={() => setEditing({ id: newId(), time: '', item: '', notes: '' })}><Plus className="size-4" /> Add item</Button>}
      />
      {editing && (
        <RecordDialog
          title={exists ? 'Edit item' : 'Add item'}
          schema={scheduleSchema}
          fields={[{ name: 'time', label: 'Time', type: 'time' }, { name: 'item', label: 'What happens' }, { name: 'notes', label: 'Notes', type: 'textarea' }]}
          record={editing}
          onSave={(s) => upsert('schedule', s)}
          onDelete={exists ? () => remove('schedule', editing.id) : undefined}
          onClose={() => setEditing(undefined)}
        />
      )}
    </div>
  )
}
