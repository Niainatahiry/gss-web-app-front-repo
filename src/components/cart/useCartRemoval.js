import { useEffect, useRef, useState } from 'react'
import { useCart } from '../../context/cartContext'

const UNDO_WINDOW_MS = 5000

/**
 * Removal + undo window shared by the drawer and the cart review step.
 *
 * `remove` returns the removed item and its original index so the caller can
 * move focus to the card that now occupies the same position (the trash
 * control that had focus no longer exists).
 */
export function useCartRemoval() {
  const { items, removeItem, restoreItem } = useCart()
  const [undoRemoval, setUndoRemoval] = useState(null)
  const timerRef = useRef(null)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const remove = (id) => {
    const index = items.findIndex((item) => item.id === id)
    if (index === -1) return null

    const item = items[index]
    removeItem(id)
    setUndoRemoval({ item, index })

    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setUndoRemoval(null), UNDO_WINDOW_MS)

    return { item, index }
  }

  const undo = () => {
    if (!undoRemoval) return null

    const pending = undoRemoval
    restoreItem(pending.item, pending.index)
    setUndoRemoval(null)
    clearTimeout(timerRef.current)

    return pending
  }

  return { undoRemoval, remove, undo }
}

export default useCartRemoval
