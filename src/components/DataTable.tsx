import {
  createFilteredRowModel, createSortedRowModel, filterFns, globalFilteringFeature, columnFilteringFeature,
  rowSortingFeature, sortFns, tableFeatures, useTable, type ColumnDef,
} from '@tanstack/react-table'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { grid } from './grid'
import { cn, inputClass } from './ui'

export const features = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns,
  sortFns,
})
export type Columns<T extends object> = ColumnDef<typeof features, T, any>[]

export function DataTable<T extends { id: string }>({ data, columns, onRowClick, empty, search, toolbar }: {
  data: T[]
  columns: Columns<T>
  onRowClick: (row: T) => void
  empty: string
  search: string
  toolbar?: ReactNode
}) {
  const [query, setQuery] = useState('')
  const table = useTable({
    features, data, columns,
    state: { globalFilter: query },
    onGlobalFilterChange: setQuery,
    globalFilterFn: 'includesString',
    getColumnCanGlobalFilter: () => true,
    getRowId: (row: T) => row.id,
  })
  const rows = table.getRowModel().rows

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={search} aria-label={search} className={cn(inputClass, 'max-w-xs')} />
        {toolbar}
      </div>
      <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white">
        <table className={cn(grid.table, 'text-left [&_tr>*:first-child]:border-l-0 [&_tr>*:last-child]:border-r-0')}>
          <thead className={grid.head}>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                <th className={grid.num}><span className="sr-only">Row</span></th>
                {group.headers.map((header) => (
                  <th key={header.id} className={grid.th}>
                    <button type="button" onClick={header.column.getToggleSortingHandler()} className="inline-flex cursor-pointer items-center gap-1">
                      <table.FlexRender header={header} />
                      {header.column.getIsSorted() === 'asc' && <ArrowUp className="size-3.5" />}
                      {header.column.getIsSorted() === 'desc' && <ArrowDown className="size-3.5" />}
                    </button>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {rows.map((row, position) => (
              <tr key={row.id} onClick={() => onRowClick(row.original)} className="cursor-pointer hover:bg-emerald-50/60">
                <td className={grid.num}>{position + 1}</td>
                {row.getAllCells().map((cell, index) => (
                  <td key={cell.id} className={grid.td}>
                    {index === 0 ? (
                      // keyboard users open the row from its first cell
                      <button type="button" className="cursor-pointer text-left font-medium"><table.FlexRender cell={cell} /></button>
                    ) : (
                      <table.FlexRender cell={cell} />
                    )}
                  </td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={columns.length + 1} className="px-3 py-8 text-center text-stone-500">{query ? 'Nothing matches your search.' : empty}</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
