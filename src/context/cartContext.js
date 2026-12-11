import { createContext, useContext } from 'react'

/**
 * Shared cart state.
 *
 * The context lives in its own module so CartProvider.jsx only exports a
 * component (React Fast Refresh), while consumers import the hook from here.
 */
export const CartContext = createContext(null)

export function useCart() {
  const context = useContext(CartContext)

  if (!context) {
    throw new Error('useCart doit être utilisé dans un CartProvider.')
  }

  return context
}
