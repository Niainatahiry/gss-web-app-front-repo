import { cn } from '../../lib/cn'

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-heading text-4xl text-white/90">{title}</h1>
        {subtitle && <p className="mt-1 font-body text-sm text-white/50">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function Panel({ children, className }) {
  return (
    <div className={cn('rounded-card bg-primary-600/40 p-5 ring-1 ring-white/10', className)}>
      {children}
    </div>
  )
}

export function Button({ children, variant = 'primary', className, ...props }) {
  const styles = {
    primary: 'bg-secondary-100 text-primary-700 hover:bg-secondary',
    secondary: 'bg-white/10 text-white hover:bg-white/15',
    danger: 'bg-red-500/90 text-white hover:bg-red-500',
    ghost: 'bg-transparent text-white/70 hover:bg-white/10 hover:text-white',
    outline: 'border border-white/15 bg-transparent text-white/80 hover:bg-white/10',
  }

  return (
    <button
      type="button"
      className={cn(
        'inline-flex cursor-pointer items-center justify-center gap-2 rounded-control px-4 py-2 font-body text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40',
        styles[variant] ?? styles.primary,
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export function Badge({ children, tone = 'neutral', className }) {
  const tones = {
    neutral: 'bg-white/10 text-white/70',
    success: 'bg-emerald-500/15 text-emerald-300',
    warning: 'bg-amber-500/15 text-amber-300',
    danger: 'bg-red-500/15 text-red-300',
    info: 'bg-tertiary/15 text-tertiary-100',
    accent: 'bg-secondary/15 text-secondary-100',
  }

  return (
    <span className={cn('inline-flex items-center rounded-full px-2.5 py-1 font-body text-[11px] font-semibold uppercase tracking-wide', tones[tone] ?? tones.neutral, className)}>
      {children}
    </span>
  )
}

export function Field({ label, children, hint, className }) {
  return (
    <label className={cn('block', className)}>
      <span className="mb-1.5 block font-body text-xs font-semibold uppercase tracking-wide text-white/50">
        {label}
      </span>
      {children}
      {hint && <span className="mt-1 block font-body text-xs text-white/35">{hint}</span>}
    </label>
  )
}

const controlClass =
  'w-full rounded-control border border-white/10 bg-primary-700/60 px-3 py-2 font-body text-sm text-white outline-none transition-colors placeholder:text-white/25 focus:border-secondary/60'

export function Input({ className, ...props }) {
  return <input className={cn(controlClass, className)} {...props} />
}

export function Select({ className, children, ...props }) {
  return (
    <select className={cn(controlClass, 'cursor-pointer', className)} {...props}>
      {children}
    </select>
  )
}

export function Textarea({ className, ...props }) {
  return <textarea className={cn(controlClass, 'min-h-24 resize-y', className)} {...props} />
}

export function Table({ children, className }) {
  return (
    <div className={cn('overflow-x-auto rounded-card ring-1 ring-white/10', className)}>
      <table className="min-w-full divide-y divide-white/10 font-body text-sm">{children}</table>
    </div>
  )
}

export function Th({ children, className }) {
  return (
    <th className={cn('whitespace-nowrap px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-white/40', className)}>
      {children}
    </th>
  )
}

export function Td({ children, className }) {
  return <td className={cn('px-4 py-3 align-middle text-white/75', className)}>{children}</td>
}

export function Pagination({ page, pageSize, totalItems, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  if (totalPages <= 1) return null

  return (
    <div className="mt-4 flex items-center justify-between gap-3 font-body text-sm text-white/50">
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
    <div className="flex flex-col items-center justify-center gap-3 rounded-card border border-dashed border-white/10 px-6 py-14 text-center">
      <p className="font-body text-lg font-semibold text-white/80">{title}</p>
      {description && <p className="max-w-md font-body text-sm text-white/45">{description}</p>}
      {action}
    </div>
  )
}

export function Loading({ label = 'Chargement…' }) {
  return <div className="py-16 text-center font-body text-sm text-white/45">{label}</div>
}

export function StatCard({ label, value, hint, tone = 'default' }) {
  const tones = {
    default: 'text-white',
    accent: 'text-secondary-100',
    info: 'text-tertiary-100',
    warning: 'text-amber-300',
    danger: 'text-red-300',
  }

  return (
    <Panel className="p-4">
      <p className="font-body text-xs font-semibold uppercase tracking-wide text-white/40">{label}</p>
      <p className={cn('mt-2 font-heading text-4xl', tones[tone] ?? tones.default)}>{value}</p>
      {hint && <p className="mt-1 font-body text-xs text-white/35">{hint}</p>}
    </Panel>
  )
}

export function Modal({ open, title, onClose, children, footer }) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 sm:p-8">
      <div className="w-full max-w-4xl rounded-card bg-primary-700 shadow-e4 ring-1 ring-white/15">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
          <h2 className="font-heading text-2xl text-white/90">{title}</h2>
          <Button variant="ghost" onClick={onClose} aria-label="Fermer">
            ✕
          </Button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto px-5 py-5">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-white/10 px-5 py-4">{footer}</div>}
      </div>
    </div>
  )
}
