import * as SelectPrimitive from '@radix-ui/react-select'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '../../lib/cn'
import surface from './surfaces'

/**
 * Select primitive — Radix for behaviour/a11y, outline field styling by default.
 *
 *   <Select
 *     aria-label="Trier par"
 *     value={sort}
 *     onValueChange={setSort}
 *     options={SORT_OPTIONS}   // [{ id, label }]
 *     size="sm"                // sm | md
 *     variant="outline"        // outline (default) | surface
 *   />
 *
 * Radix gives: keyboard (↑/↓, Home/End, type-ahead, Esc, Tab), focus
 * management, portal rendering and ARIA wiring.
 *
 * Visual language: the default trigger is the outlined field used by the
 * edition picker on the product page — hairline border, transparent face and
 * a yellow focus ring. The teal `surface` recipe (see surfaces.js) stays
 * opt-in for a filled field; it is not the standard, so the yellow CTA keeps
 * the only saturated fill on the view.
 *
 * On the surface variant, text sits at full white: white on tertiary-400 is
 * ≈ 4.4:1, so a /60 tint would fall well below AA. The placeholder keeps the
 * tint (it is not essential content and the label above it carries the
 * meaning).
 */

const sizes = {
  sm: 'h-9 pl-3 pr-2.5 text-sm',
  md: 'h-11 pl-4 pr-3 text-sm',
}

const variants = {
  surface:
    surface +
    ' data-[state=open]:bg-tertiary-300 data-[state=open]:ring-white/25 data-[state=open]:shadow-e2',
  outline:
    'border border-white/15 bg-transparent text-white/90 ' +
    'hover:border-white/25 hover:bg-white/5 ' +
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary ' +
    'data-[state=open]:border-white/25 data-[state=open]:bg-white/5',
}

const trigger =
  'group inline-flex min-w-0 cursor-pointer items-center justify-between gap-2 rounded-control ' +
  'data-[placeholder]:text-white/70 ' +
  'data-[disabled]:pointer-events-none data-[disabled]:opacity-50'

const item =
  'flex min-w-0 cursor-pointer select-none items-center justify-between gap-2 text-left ' +
  'rounded-control px-3 py-2 text-sm text-white/75 outline-none ' +
  'data-[highlighted]:bg-white/10 data-[highlighted]:text-white ' +
  'data-[state=checked]:text-white ' +
  'data-[disabled]:pointer-events-none data-[disabled]:opacity-40'

function Select({
  value,
  onValueChange,
  options = [],
  size = 'sm',
  variant = 'outline',
  placeholder = 'Sélectionner…',
  className,
  disabled = false,
  ...props
}) {
  return (
    <SelectPrimitive.Root
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
    >
      <SelectPrimitive.Trigger
        className={cn(trigger, variants[variant], sizes[size], className)}
        {...props}
      >
        {/* Radix drops `className` on `Value`, so the truncation lives on this
            wrapper: the selected label stays on one line with an ellipsis
            instead of pushing the chevron out of the trigger. */}
        <span className="min-w-0 flex-1 truncate text-left">
          <SelectPrimitive.Value placeholder={placeholder} />
        </span>
        <SelectPrimitive.Icon asChild>
          <ChevronDown
            size={16}
            className="shrink-0 text-white/60 transition-colors duration-200 group-hover:text-white group-data-[state=open]:text-white"
          />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          className={cn(
            // Fixed to the trigger's width (not `min-w`, which let a long
            // option stretch the panel): labels wrap inside the panel instead
            // of widening it.
            'z-50 w-[var(--radix-select-trigger-width)] overflow-hidden',
            'rounded-card bg-tertiary-600/95 p-1 shadow-e4 ring-1 ring-white/10 backdrop-blur-xl',
            'data-[state=open]:animate-[select-in_120ms_var(--ease-material)]',
            'motion-reduce:animate-none'
          )}
        >
          <SelectPrimitive.Viewport>
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.id}
                value={option.id}
                className={item}
              >
                {/* Options get two lines before clamping, so long edition
                    names stay readable without blowing up the panel width. */}
                <SelectPrimitive.ItemText className="min-w-0 flex-1 line-clamp-2 break-words">
                  {option.label}
                </SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator>
                  <Check size={14} className="shrink-0 text-secondary" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}

export default Select
