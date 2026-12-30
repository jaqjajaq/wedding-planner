// One spreadsheet look for every table: full grid lines, even rows, numbered rows, tinted editable cells.
export const grid = {
  table: 'w-full border-collapse text-[15px] leading-snug whitespace-nowrap tabular-nums',
  head: 'bg-stone-50 text-[13px] text-stone-600',
  th: 'border border-stone-200 px-2 py-2 align-bottom font-semibold',
  td: 'border border-stone-200 px-2 py-1.5 h-11',
  num: 'border border-stone-200 bg-stone-50 w-8 px-1 text-center text-xs text-stone-500',
  edit: 'bg-amber-50/60 px-0.5',
  foot: 'bg-stone-100 font-semibold',
}
