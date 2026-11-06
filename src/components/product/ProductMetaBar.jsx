import { useId } from 'react'
import { Check, Gamepad2, Info } from 'lucide-react'
import { cn } from '../../lib/cn'

const DELIVERY_TYPE_LABELS = {
  KEY: 'Clé produit',
  ACCOUNT: 'Compte',
  ALTERGIFT: 'Cadeau',
  ACCESS: 'Accès',
  OTHER: 'Téléchargement digital',
}

function Divider() {
  return <span aria-hidden="true" className="h-5 w-px shrink-0 bg-white/10" />
}

/**
 * Compact attribute strip under the product title: platform and delivery
 * format, plus an info button that will eventually open the activation steps.
 *
 * The info button's tooltip is CSS-only: it fades in after a deliberate
 * 500 ms hover (so it never flashes while the pointer crosses the strip) and
 * hides immediately on leave. Focus-visible shows it too, for keyboard users.
 */
function ProductMetaBar({
  platform,
  platformLogo,
  deliveryType,
  onActivationClick,
  className,
}) {
  const tooltipId = useId()
  const deliveryLabel =
    DELIVERY_TYPE_LABELS[deliveryType] ?? DELIVERY_TYPE_LABELS.OTHER

  return (
    <div
      className={cn(
        'relative inline-flex max-w-full flex-wrap items-center gap-x-3 gap-y-2',
        // Extra right padding reserves the info button's slot, so it stays
        // pinned to the right edge even when the bar wraps on narrow columns.
        'rounded-full bg-white/5 p-2 pr-14',
        'font-body text-sm text-primary-100',
        'ring-1 ring-white/10',
        className
      )}
    >
      {/* Platform — the 36px logo sits flush against the bar's even padding,
          so it is surrounded by the same 8px on the left, top and bottom. */}
      <span className="inline-flex items-center gap-2.5 text-white">
        {platformLogo ? (
          <img
            src={platformLogo}
            alt=""
            className="size-9 shrink-0 rounded-full object-contain"
          />
        ) : (
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10">
            <Gamepad2 size={20} />
          </span>
        )}

        <span className="font-medium">{platform || 'Plateforme inconnue'}</span>
      </span>

      <Divider />

      {/* Delivery format — key, account, gift… */}
      <span className="inline-flex items-center gap-1.5 text-white">
        <Check size={17} className="shrink-0 text-emerald-400" />

        {deliveryLabel}
      </span>

      {/* Activation help — pinned to the right edge (same 8px as the logo on
          the left) regardless of wrapping, so it always sits at the bar's
          extremity. The tooltip is a sibling of the button so the `peer-*`
          variants can show it after a deliberate hover delay. */}
      <button
        type="button"
        aria-label="Comment activer ce produit ?"
        aria-describedby={tooltipId}
        aria-haspopup="dialog"
        onClick={onActivationClick}
        className={cn(
          'peer absolute right-2 top-2 z-10 inline-flex size-9 items-center justify-center rounded-full',
          'text-primary-100/60 transition-colors duration-200 ease-material',
          'hover:bg-white/10 hover:text-white',
          'focus-visible:text-white focus-visible:outline-none',
          'focus-visible:ring-2 focus-visible:ring-secondary',
          'cursor-pointer'
        )}
      >
        <Info size={18} />
      </button>

      <span
        id={tooltipId}
        role="tooltip"
        className={cn(
          'pointer-events-none absolute right-0 top-full z-20 mt-2',
          'w-max max-w-56 rounded-control border border-white/10',
          'bg-primary-600 px-3 py-1.5 text-center text-xs font-medium',
          'leading-snug text-primary-100 shadow-e3',
          'opacity-0 transition-opacity duration-150 ease-material',
          'delay-0 peer-hover:opacity-100 peer-hover:delay-500',
          'peer-focus-visible:opacity-100 peer-focus-visible:delay-500',
          'motion-reduce:transition-none motion-reduce:delay-0'
        )}
      >
        Comment activer ce produit ?
      </span>
    </div>
  )
}

export default ProductMetaBar
