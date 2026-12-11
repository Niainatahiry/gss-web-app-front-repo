import { Navigate } from 'react-router-dom'

/**
 * The cart and the checkout are one surface now: `/cart` keeps the footer and
 * old links working by landing on the first checkout step.
 */
function CartPage() {
  return <Navigate to="/checkout?etape=panier" replace />
}

export default CartPage
