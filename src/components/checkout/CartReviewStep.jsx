import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShoppingCart } from 'lucide-react'
import { useCart } from '../../context/cartContext'
import { useCartRemoval } from '../cart/useCartRemoval'
import CartItemRow from '../cart/CartItemRow'
import Button from '../ui/Button'

/**
 * Step 1 — cart validation. Shares the row component and the undo behaviour
 * with the drawer, so both surfaces stay consistent.
 */
function CartReviewStep() {
  const navigate = useNavigate()
  const { items, changeQuantity } = useCart()
  const { undoRemoval, remove, undo } = useCartRemoval()
  const containerRef = useRef(null)

  const handleRemove = (id) => {
    const result = remove(id)
    if (!result) return

    requestAnimationFrame(() => {
      const controls =
        containerRef.current?.querySelectorAll('[data-cart-remove]')
      const target = controls?.[Math.min(result.index, controls.length - 1)]
      const emptyCta = containerRef.current?.querySelector(
        '[data-cart-empty-cta]'
      )

      if (target) {
        target.focus()
      } else if (emptyCta) {
        emptyCta.focus()
      } else {
        containerRef.current?.focus()
      }
    })
  }

  const handleUndo = () => {
    const pending = undo()
    if (!pending) return

    requestAnimationFrame(() => {
      containerRef.current
        ?.querySelector(`[data-cart-remove="${pending.item.id}"]`)
        ?.focus()
    })
  }

  return (
    <div ref={containerRef} tabIndex={-1} className="outline-none">
      {items.length === 0 ? (
        <div className="rounded-card border border-white/10 bg-surface p-8 text-center shadow-e1">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-white/5 text-white/40">
            <ShoppingCart size={20} strokeWidth={2} />
          </span>

          <p className="mt-4 font-display text-base font-semibold text-white">
            Votre panier est vide.
          </p>
          <p className="mt-1 font-body text-sm text-white/60">
            Ajoutez un jeu pour commencer votre commande.
          </p>

          <Button
            variant="outline"
            size="sm"
            className="mt-5"
            data-cart-empty-cta
            onClick={() => navigate('/search')}
          >
            Explorer la boutique
          </Button>
        </div>
      ) : (
        <>
          <ul className="space-y-2">
            {items.map((item) => (
              <CartItemRow
                key={item.id}
                item={item}
                onRemove={handleRemove}
                onChangeQuantity={changeQuantity}
              />
            ))}
          </ul>
        </>
      )}

      {undoRemoval && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex items-center justify-between gap-3 rounded-card border border-white/10 bg-white/5 px-4 py-3"
        >
          <p className="min-w-0 truncate font-body text-sm text-white/80">
            «&nbsp;{undoRemoval.item.productName}&nbsp;» retiré.
          </p>

          <Button variant="outline" size="sm" onClick={handleUndo}>
            Annuler
          </Button>
        </div>
      )}
    </div>
  )
}

export default CartReviewStep
