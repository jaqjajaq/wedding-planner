import {
  Armchair, Bed, Cake, Camera, Car, Church, Flower2, Gem, Gift, Heart, Mail, MapPin, Music, PartyPopper, Plane,
  Scissors, Shirt, Sparkles, Star, Tag, Utensils, Wine, type LucideIcon,
} from 'lucide-react'
import { newId, sectionSchema, type Section } from '../model'
import { remove, upsert, useStore } from '../store'
import { RecordDialog } from './RecordDialog'
import { cn } from './ui'

export const ICONS: Record<string, LucideIcon> = {
  tag: Tag, pin: MapPin, utensils: Utensils, cake: Cake, flower: Flower2, camera: Camera, shirt: Shirt, sparkles: Sparkles,
  music: Music, mail: Mail, gift: Gift, car: Car, bed: Bed, plane: Plane, church: Church, gem: Gem, wine: Wine,
  party: PartyPopper, scissors: Scissors, chair: Armchair, heart: Heart, star: Star,
}

// full class names, so Tailwind can find them
export const COLORS: Record<string, { soft: string; solid: string; head: string }> = {
  rose: { soft: 'bg-rose-100 text-rose-700', solid: 'bg-rose-500', head: 'bg-rose-100' },
  orange: { soft: 'bg-orange-100 text-orange-700', solid: 'bg-orange-500', head: 'bg-orange-100' },
  amber: { soft: 'bg-amber-100 text-amber-700', solid: 'bg-amber-500', head: 'bg-amber-100' },
  emerald: { soft: 'bg-emerald-100 text-emerald-700', solid: 'bg-emerald-500', head: 'bg-emerald-100' },
  teal: { soft: 'bg-teal-100 text-teal-700', solid: 'bg-teal-500', head: 'bg-teal-100' },
  sky: { soft: 'bg-sky-100 text-sky-700', solid: 'bg-sky-500', head: 'bg-sky-100' },
  indigo: { soft: 'bg-indigo-100 text-indigo-700', solid: 'bg-indigo-500', head: 'bg-indigo-100' },
  violet: { soft: 'bg-violet-100 text-violet-700', solid: 'bg-violet-500', head: 'bg-violet-100' },
  pink: { soft: 'bg-pink-100 text-pink-700', solid: 'bg-pink-500', head: 'bg-pink-100' },
  stone: { soft: 'bg-stone-200 text-stone-700', solid: 'bg-stone-500', head: 'bg-stone-200' },
}
export const colorOf = (name: string) => COLORS[name] ?? COLORS.stone

export function CategoryIcon({ category, className }: { category: Pick<Section, 'icon' | 'color'>; className?: string }) {
  const Icon = ICONS[category.icon] ?? Tag
  return (
    <span aria-hidden className={cn('flex size-12 shrink-0 items-center justify-center rounded-xl', colorOf(category.color).soft, className)}>
      <Icon className="size-1/2" />
    </span>
  )
}

export const blankSection = (): Section => ({ id: newId(), name: '', icon: 'tag', color: 'emerald', budget: 0, hasVendors: true, payments: [] })

export function CategoryDialog({ section, onClose, onSaved }: { section: Section; onClose: () => void; onSaved?: (s: Section) => void }) {
  const { data } = useStore()
  const exists = data.sections.some((s) => s.id === section.id)
  // only empty categories can be deleted, so nothing is lost by accident
  const inUse = data.tasks.some((t) => t.sectionId === section.id) || data.vendors.some((v) => v.sectionId === section.id) || section.payments.length > 0
  return (
    <RecordDialog
      title={exists ? 'Edit category' : 'New category'}
      schema={sectionSchema}
      fields={[
        { name: 'name', label: 'Name', wide: !section.hasVendors },
        ...(section.hasVendors ? [{ name: 'budget', label: 'Budget', type: 'number' as const }] : []),
        { name: 'icon', label: 'Icon', type: 'icon' },
        { name: 'color', label: 'Color', type: 'color' },
      ]}
      record={section}
      onSave={(s) => { upsert('sections', s); onSaved?.(s) }}
      onDelete={exists && !inUse ? () => remove('sections', section.id) : undefined}
      onClose={onClose}
    />
  )
}
