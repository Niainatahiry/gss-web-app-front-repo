import { defineStepper } from '@stepperize/react'

/**
 * Checkout flow definition.
 *
 * Kept at module scope: a definition creates a new flow on every call, so
 * recreating it inside a component would remount the flow on each render.
 */
export const checkoutStepper = defineStepper(
  [
    { id: 'panier', title: 'Panier' },
    { id: 'paiement', title: 'Paiement' },
    { id: 'livraison', title: 'Livraison' },
  ],
  { linear: true }
)
