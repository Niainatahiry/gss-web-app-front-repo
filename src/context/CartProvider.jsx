import { useCallback, useMemo, useState } from 'react'
import { bestSellers } from '../data/products'
import { CartContext } from './cartContext'

/* Demo seed: the storefront has no cart service yet, so the drawer and the
   checkout flow share the first three mock products. Replace this list when
   the real cart source lands. */
const DEMO_CART = bestSellers.slice(0, 3).map((product) => ({
  ...product,
  quantity: 1,
}))

function CartProvider({ children }) {
  const [items, setItems] = useState(DEMO_CART)

  const changeQuantity = useCallback((id, delta) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item
      )
    )
  }, [])

  const removeItem = useCallback((id) => {
    setItems((current) => current.filter((item) => item.id !== id))
  }, [])

  const restoreItem = useCallback((item, index) => {
    setItems((current) => {
      if (current.some((entry) => entry.id === item.id)) return current

      const next = [...current]
      next.splice(Math.min(index, next.length), 0, item)
      return next
    })
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  const value = useMemo(() => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
    const subtotal = items.reduce(
      (sum, item) => sum + (item.salePrice ?? 0) * item.quantity,
      0
    )

    return {
      items,
      itemCount,
      subtotal,
      changeQuantity,
      removeItem,
      restoreItem,
      clearCart,
    }
  }, [items, changeQuantity, removeItem, restoreItem, clearCart])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export default CartProvider
