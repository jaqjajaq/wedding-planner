import { AlertDialog } from '@base-ui/react/alert-dialog'
import { Button as BaseButton } from '@base-ui/react/button'
import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox'
import { Dialog } from '@base-ui/react/dialog'
import { Select as BaseSelect } from '@base-ui/react/select'
import { cva, type VariantProps } from 'class-variance-authority'
import { clsx, type ClassValue } from 'clsx'
import { Check, ChevronDown, X } from 'lucide-react'
import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { twMerge } from 'tailwind-merge'

export const cn = (...classes: ClassValue[]) => twMerge(clsx(classes))

const button = cva(
  'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium whitespace-nowrap cursor-pointer outline-offset-2 focus-visible:outline-2 focus-visible:outline-emerald-600 disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-emerald-700 text-white hover:bg-emerald-800',
        secondary: 'border border-stone-300 bg-white hover:bg-stone-100',
        ghost: 'text-stone-600 hover:bg-stone-200/70',
      },
      size: { md: 'h-9 px-3 text-sm', sm: 'h-7 px-2 text-xs', icon: 'size-8' },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export const Button = ({ className, variant, size, ...props }: ComponentProps<typeof BaseButton> & VariantProps<typeof button>) => (
  <BaseButton type="button" {...props} className={cn(button({ variant, size }), className as string)} />
)

export const inputClass =
  'h-9 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20'

export const Card = ({ className, ...props }: ComponentProps<'section'>) => (
  <section {...props} className={cn('rounded-xl border border-stone-200 bg-white p-4 shadow-xs', className)} />
)

export function Badge({ tone = 'neutral', children }: { tone?: 'neutral' | 'good' | 'warn' | 'bad'; children: ReactNode }) {
  const tones = { neutral: 'bg-stone-100 text-stone-700', good: 'bg-emerald-100 text-emerald-800', warn: 'bg-amber-100 text-amber-800', bad: 'bg-red-100 text-red-800' }
  return <span className={cn('inline-block rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap', tones[tone])}>{children}</span>
}

export const Checkbox = (props: ComponentProps<typeof BaseCheckbox.Root>) => (
  <BaseCheckbox.Root {...props} className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded border border-stone-400 bg-white data-checked:border-emerald-700 data-checked:bg-emerald-700">
    <BaseCheckbox.Indicator>
      <Check className="size-3.5 text-white" />
    </BaseCheckbox.Indicator>
  </BaseCheckbox.Root>
)

export type Option = { value: string; label: string }

export function Select({ value, onChange, options, label, className }: { value: string; onChange: (value: string) => void; options: Option[]; label: string; className?: string }) {
  return (
    <BaseSelect.Root items={options} value={value} onValueChange={(v) => onChange(v ?? '')}>
      <BaseSelect.Trigger aria-label={label} className={cn(inputClass, 'flex cursor-pointer items-center justify-between gap-2 text-left', className)}>
        <BaseSelect.Value className="truncate" />
        <ChevronDown className="size-4 shrink-0 text-stone-500" />
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner sideOffset={4} alignItemWithTrigger={false} className="z-50">
          <BaseSelect.Popup className="max-h-64 min-w-(--anchor-width) overflow-y-auto rounded-lg border border-stone-200 bg-white p-1 shadow-lg">
            {options.map((o) => (
              <BaseSelect.Item key={o.value} value={o.value} className="flex cursor-pointer items-center justify-between gap-4 rounded px-2 py-1.5 text-sm data-highlighted:bg-emerald-50">
                <BaseSelect.ItemText>{o.label}</BaseSelect.ItemText>
                <BaseSelect.ItemIndicator>
                  <Check className="size-4 text-emerald-700" />
                </BaseSelect.ItemIndicator>
              </BaseSelect.Item>
            ))}
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  )
}

const backdrop = 'fixed inset-0 z-40 bg-stone-900/40'
const popup = 'fixed top-1/2 left-1/2 z-40 max-h-[90vh] w-[min(34rem,calc(100vw-2rem))] -translate-1/2 overflow-y-auto rounded-xl bg-white p-5 shadow-xl'

export function Modal({ open, onClose, title, wide, children }: { open: boolean; onClose: () => void; title: string; wide?: boolean; children: ReactNode }) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className={backdrop} />
        <Dialog.Popup className={cn(popup, wide && 'w-[min(46rem,calc(100vw-2rem))]')}>
          <div className="mb-4 flex items-center justify-between">
            <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
            <Dialog.Close render={<Button variant="ghost" size="icon" aria-label="Close" />}>
              <X className="size-4" />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export function Confirm({ trigger, title, message, action, onConfirm }: { trigger: ReactElement; title: string; message: string; action: string; onConfirm: () => void }) {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger render={trigger} />
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className={cn(backdrop, 'z-50')} />
        <AlertDialog.Popup className={cn(popup, 'z-50 w-[min(24rem,calc(100vw-2rem))]')}>
          <AlertDialog.Title className="text-lg font-semibold">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-1 text-sm text-stone-600">{message}</AlertDialog.Description>
          <div className="mt-5 flex justify-end gap-2">
            <AlertDialog.Close render={<Button variant="secondary" />}>Cancel</AlertDialog.Close>
            <AlertDialog.Close render={<Button />} onClick={onConfirm}>{action}</AlertDialog.Close>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
