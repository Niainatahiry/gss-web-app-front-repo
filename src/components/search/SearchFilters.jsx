import { useState } from 'react'
import { Check, ChevronDown, X } from 'lucide-react'
import { cn } from '../../lib/cn'

function FilterSection({ title, children }) {
  const [open, setOpen] = useState(true)

  return (
    <section className="border-t border-tertiary-100/15 py-5 first:border-t-0 first:pt-0">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="group flex w-full cursor-pointer items-center justify-between gap-3 text-left"
      >
        <span className="font-body text-2xl font-semibold text-white">{title}</span>
        <ChevronDown
          size={18}
          className={cn(
            'shrink-0 text-white/60 transition-transform duration-200 group-hover:text-white/90',
            open && 'rotate-180'
          )}
        />
      </button>

      {open && <div className="mt-2 space-y-0.5">{children}</div>}
    </section>
  )
}

function CheckboxRow({ label, count, checked, onChange }) {
  return (
    <label className="group -mx-2 flex cursor-pointer items-center gap-3.5 rounded-control px-2 py-3 font-body text-sm text-white/85 transition-colors hover:bg-tertiary-100/10 hover:text-white">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={cn(
          'flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] border bg-tertiary-700/70 transition-colors',
          'peer-focus-visible:ring-2 peer-focus-visible:ring-secondary/50 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-tertiary-600',
          checked
            ? 'border-secondary bg-secondary text-primary-700'
            : 'border-white/55 text-transparent group-hover:border-white/80'
        )}
      >
        <Check size={16} strokeWidth={3} className="transition-opacity duration-150" />
      </span>
      <span className="flex-1 leading-snug">{label}</span>
      <span className="text-xs tabular-nums text-white/55">{count}</span>
    </label>
  )
}

function SearchFilters({
  facets,
  selectedPlatforms = [],
  onTogglePlatform,
  onReset,
  onClose,
  className,
}) {
  return (
    <div className={cn('rounded-card p-4', className)}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-body text-lg font-semibold uppercase tracking-wide text-white/90">
          Filtres
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            className="cursor-pointer font-body text-xs text-white/70 transition-colors hover:text-white"
          >
            Réinitialiser
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer les filtres"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-control text-white/60 transition-colors hover:bg-tertiary-100/15 hover:text-white"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      <FilterSection title="Plateforme">
        {facets.platforms.length === 0 ? (
          <p className="font-body text-sm text-white/40">Chargement…</p>
        ) : (
          facets.platforms.map((platform) => (
            <CheckboxRow
              key={platform.value}
              label={platform.label ?? platform.value}
              count={platform.count}
              checked={selectedPlatforms.includes(platform.value)}
              onChange={() => onTogglePlatform(platform.value)}
            />
          ))
        )}
      </FilterSection>
    </div>
  )
}

export default SearchFilters
