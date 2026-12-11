import { useEffect, useRef } from 'react'
import { ShoppingCart, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { formatAriary } from '../../utils/formatPrice'
import { cn } from '../../lib/cn'
import { useCart } from '../../context/cartContext'
import Button from '../ui/Button'
import IconButton from '../ui/IconButton'
import CartItemRow from './CartItemRow'
import { useCartRemoval } from './useCartRemoval'

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function CartDrawer({ open, onClose }) {
  const panelRef = useRef(null)
  const navigate = useNavigate()
  const { items, itemCount, subtotal, changeQuantity } = useCart()
  const { undoRemoval, remove, undo } = useCartRemoval()

  const total = subtotal

  /* Same focus/scroll contract as SearchFiltersDrawer: lock the page, move
     focus into the panel, and hand it back to the trigger on close. */
  useEffect(() => {
    if (!open) return

    const previouslyFocused = document.activeElement
    const previousOverflow = document.body.style.overflow

    document.body.style.overflow = 'hidden'
    panelRef.current?.focus()

    return () => {
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus?.()
    }
  }, [open])

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      onClose()
      return
    }

    if (event.key !== 'Tab') return

    const focusables = panelRef.current?.querySelectorAll(FOCUSABLE_SELECTOR)
    if (!focusables?.length) return

    const first = focusables[0]
    const last = focusables[focusables.length - 1]

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  const handleRemove = (id) => {
    const result = remove(id)
    if (!result) return

    /* The trash control that had focus is gone: keep focus inside the dialog
       by handing it to the card that now occupies the same position. */
    requestAnimationFrame(() => {
      const controls = panelRef.current?.querySelectorAll('[data-cart-remove]')
      const target = controls?.[Math.min(result.index, controls.length - 1)]
      const emptyCta = panelRef.current?.querySelector('[data-cart-empty-cta]')

      if (target) {
        target.focus()
      } else if (emptyCta) {
        emptyCta.focus()
      } else {
        panelRef.current?.focus()
      }
    })
  }

  const handleUndo = () => {
    const pending = undo()
    if (!pending) return

    requestAnimationFrame(() => {
      const restored = panelRef.current?.querySelector(
        `[data-cart-remove="${pending.item.id}"]`
      )
      const target = restored ?? panelRef.current

      target?.focus()
    })
  }

  const goTo = (path) => {
    onClose()
    navigate(path)
  }

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          'fixed inset-0 z-[55] bg-black/60 transition-opacity duration-300 motion-reduce:transition-none',
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        )}
      />

      <aside
        id="cart-drawer"
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Panier"
        aria-hidden={!open}
        inert={!open}
        onKeyDown={handleKeyDown}
        className={cn(
          'fixed inset-y-0 right-0 z-[60] flex h-dvh w-full max-w-[460px] flex-col border-l border-white/10 bg-menu-surface shadow-e4 outline-none transition-transform duration-300 ease-material motion-reduce:transition-none',
          open ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        {/* ==================== HEADER ==================== */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-white/10 px-5 py-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-white">
              Votre panier
            </h2>
            <p className="mt-0.5 font-display text-[11px] font-medium uppercase tracking-[0.14em] text-white/60">
              {itemCount} article{itemCount > 1 ? 's' : ''}
            </p>
          </div>

          <IconButton
            onClick={onClose}
            aria-label="Fermer le panier"
            className="-mr-1 h-9 w-9"
          >
            <X size={18} strokeWidth={2} />
          </IconButton>
        </div>

        {/* ==================== ITEMS (the only scrollable zone) ==================== */}
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-white/5 text-white/40">
              <ShoppingCart size={20} strokeWidth={2} />
            </span>

            <p className="font-body text-sm text-white/60">
              Votre panier est vide.
            </p>

            <Button
              variant="outline"
              size="sm"
              data-cart-empty-cta
              onClick={onClose}
            >
              Continuer mes achats
            </Button>
          </div>
        ) : (
          <ul className="flex-1 space-y-2 overflow-y-auto overscroll-contain scrollbar-slim px-5 py-3">
            {items.map((item) => (
              <CartItemRow
                key={item.id}
                item={item}
                onRemove={handleRemove}
                onChangeQuantity={changeQuantity}
              />
            ))}
          </ul>
        )}

        {/* ==================== UNDO — soft recovery for removals ==================== */}
        {undoRemoval && (
          <div
            role="status"
            aria-live="polite"
            className="flex shrink-0 items-center justify-between gap-3 border-t border-white/10 px-5 py-3"
          >
            <p className="min-w-0 truncate font-body text-sm text-white/80">
              «&nbsp;{undoRemoval.item.productName}&nbsp;» retiré.
            </p>

            <Button variant="outline" size="sm" onClick={handleUndo}>
              Annuler
            </Button>
          </div>
        )}

        {/* ==================== FOOTER — anchored to the bottom ==================== */}
        <div className="shrink-0 border-t border-white/10 bg-menu-surface px-5 py-4">
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <span className="font-display text-[11px] font-medium uppercase tracking-[0.14em] text-white/50">
              Total
            </span>
            <span className="font-body text-lg font-bold text-white">
              {formatAriary(total)} Ar
            </span>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => goTo('/checkout?etape=panier')}
            >
              Voir panier
            </Button>

            <Button
              variant="primary"
              className="flex-1"
              disabled={items.length === 0}
              onClick={() => goTo('/checkout?etape=panier&passer=paiement')}
            >
              Payer
            </Button>
          </div>
        </div>
      </aside>
    </>
  )
}

export default CartDrawer
