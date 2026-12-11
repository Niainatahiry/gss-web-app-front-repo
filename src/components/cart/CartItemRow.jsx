import { Minus, Plus, Trash2 } from 'lucide-react'
import { formatAriary } from '../../utils/formatPrice'

/**
 * One cart line, shared by the drawer and the first checkout step so the two
 * views cannot drift apart. The row is a `<li>`: render it inside a `<ul>`.
 */
function CartItemRow({ item, onRemove, onChangeQuantity }) {
  return (
    <li className="group flex h-28 gap-3 overflow-hidden rounded-card bg-white/[0.04] p-3.5 transition-colors duration-200 ease-material hover:bg-white/[0.06] motion-reduce:transition-none">
      <img
        src={item.imageUrl}
        alt=""
        loading="lazy"
        decoding="async"
        className="h-full aspect-square shrink-0 rounded-field object-cover"
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-1">
          <p
            className="min-w-0 flex-1 truncate font-body text-sm font-medium leading-tight text-white"
            title={item.productName}
          >
            {item.productName}
          </p>

          <button
            type="button"
            data-cart-remove={item.id}
            onClick={() => onRemove(item.id)}
            aria-label={`Retirer ${item.productName}`}
            className="-mr-1 -mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-control text-white/40 transition-colors hover:bg-white/10 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
          >
            <Trash2 size={14} strokeWidth={2} />
          </button>
        </div>

        <p className="mt-0.5 truncate font-display text-[11px] font-medium uppercase leading-none tracking-[0.08em] text-white/65">
          {item.platforms.join(' · ')}
        </p>

        <div className="mt-auto flex items-end justify-between gap-2">
          <div className="inline-flex h-7 shrink-0 items-center overflow-hidden rounded-control bg-white/5 ring-1 ring-white/10">
            <button
              type="button"
              onClick={() => onChangeQuantity(item.id, -1)}
              disabled={item.quantity <= 1}
              aria-label={`Diminuer la quantité de ${item.productName}`}
              className="grid h-7 w-6 place-items-center text-white/60 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-secondary disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Minus size={12} strokeWidth={2.5} />
            </button>

            <span
              aria-live="polite"
              className="w-5 text-center font-body text-xs font-semibold text-white"
            >
              {item.quantity}
            </span>

            <button
              type="button"
              onClick={() => onChangeQuantity(item.id, 1)}
              aria-label={`Augmenter la quantité de ${item.productName}`}
              className="grid h-7 w-6 place-items-center text-white/60 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-secondary"
            >
              <Plus size={12} strokeWidth={2.5} />
            </button>
          </div>

          <span className="whitespace-nowrap font-body text-sm font-semibold text-white">
            {formatAriary((item.salePrice ?? 0) * item.quantity)} Ar
          </span>
        </div>
      </div>
    </li>
  )
}

export default CartItemRow
