import { X } from 'lucide-react'
import { cn } from '../../lib/cn'
import { Button as UiButton } from './ui/button'
import { Badge as UiBadge } from './ui/badge'
import { Card } from './ui/card'
import { Input as UiInput } from './ui/input'
import { Select as UiSelect } from './ui/select'
import { Textarea as UiTextarea } from './ui/textarea'
import { Label } from './ui/label'
import { Table as UiTable, Th as UiTh, Td as UiTd } from './ui/table'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from './ui/dialog'

/**
 * Façade de l'admin au-dessus des primitives shadcn/ui.
 * L'API (noms + props) reste identique à l'ancienne version : les pages
 * n'ont pas d'import à changer, seules les couleurs sont désormais
 * centralisées ici et dans `src/styles/admin.css`.
 */

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-body text-2xl font-semibold tracking-tight text-admin-foreground">{title}</h1>
        {subtitle && <p className="mt-1 font-body text-sm text-admin-muted-foreground">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function Panel({ children, className }) {
  return <Card className={cn('p-5', className)}>{children}</Card>
}

const BUTTON_VARIANTS = {
  primary: 'default',
  secondary: 'secondary',
  danger: 'destructive',
  ghost: 'ghost',
  outline: 'outline',
}

export function Button({ children, variant = 'primary', className, ...props }) {
  return (
    <UiButton variant={BUTTON_VARIANTS[variant] ?? 'default'} className={className} {...props}>
      {children}
    </UiButton>
  )
}

const BADGE_TONES = {
  neutral: 'secondary',
  success: 'success',
  warning: 'warning',
  danger: 'destructive',
  info: 'info',
  accent: 'accent',
}

export function Badge({ children, tone = 'neutral', className }) {
  return (
    <UiBadge variant={BADGE_TONES[tone] ?? 'secondary'} className={className}>
      {children}
    </UiBadge>
  )
}

export function Field({ label, children, hint, className }) {
  return (
    <label className={cn('block', className)}>
      <Label>{label}</Label>
      {children}
      {hint && <span className="mt-1 block font-body text-xs text-slate-400">{hint}</span>}
    </label>
  )
}

export function Input({ className, ...props }) {
  return <UiInput className={className} {...props} />
}

export function Select({ className, children, ...props }) {
  return (
    <UiSelect className={className} {...props}>
      {children}
    </UiSelect>
  )
}

export function Textarea({ className, ...props }) {
  return <UiTextarea className={className} {...props} />
}

export function Table({ children, className }) {
  return <UiTable className={className}>{children}</UiTable>
}

export function Th({ children, className }) {
  return <UiTh className={className}>{children}</UiTh>
}

export function Td({ children, className }) {
  return <UiTd className={className}>{children}</UiTd>
}

export function Pagination({ page, pageSize, totalItems, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  if (totalPages <= 1) return null

  return (
    <div className="mt-4 flex items-center justify-between gap-3 font-body text-sm text-admin-muted-foreground">
      <span>
        Page {page} / {totalPages} · {totalItems} résultat{totalItems > 1 ? 's' : ''}
      </span>
      <div className="flex items-center gap-2">
        <Button variant="secondary" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          Précédent
        </Button>
        <Button variant="secondary" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
          Suivant
        </Button>
      </div>
    </div>
  )
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-card border border-dashed border-admin-border px-6 py-14 text-center">
      <p className="font-body text-base font-semibold text-slate-800">{title}</p>
      {description && <p className="max-w-md font-body text-sm text-admin-muted-foreground">{description}</p>}
      {action}
    </div>
  )
}

export function Loading({ label = 'Chargement…' }) {
  return <div className="py-16 text-center font-body text-sm text-admin-muted-foreground">{label}</div>
}

export function StatCard({ label, value, hint, tone = 'default' }) {
  const tones = {
    default: 'text-slate-900',
    accent: 'text-blue-600',
    info: 'text-sky-600',
    warning: 'text-amber-600',
    danger: 'text-red-600',
  }

  return (
    <Card className="p-4">
      <p className="font-body text-xs font-semibold uppercase tracking-wide text-admin-muted-foreground">{label}</p>
      <p className={cn('mt-2 font-body text-3xl font-semibold tabular-nums tracking-tight', tones[tone] ?? tones.default)}>
        {value}
      </p>
      {hint && <p className="mt-1 font-body text-xs text-slate-400">{hint}</p>}
    </Card>
  )
}

export function Modal({ open, title, onClose, children, footer }) {
  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onClose?.() }}>
      <DialogContent aria-describedby={undefined}>
        <div className="flex items-center justify-between gap-4 border-b border-admin-border px-5 py-4">
          <DialogTitle>{title}</DialogTitle>
          <DialogClose asChild>
            <UiButton variant="ghost" size="icon" aria-label="Fermer">
              <X size={18} />
            </UiButton>
          </DialogClose>
        </div>
        <div className="scrollbar-slim max-h-[70vh] overflow-y-auto px-5 py-5">{children}</div>
        {footer && (
          <div className="flex flex-wrap justify-end gap-2 border-t border-admin-border px-5 py-4">{footer}</div>
        )}
      </DialogContent>
    </Dialog>
  )
}
