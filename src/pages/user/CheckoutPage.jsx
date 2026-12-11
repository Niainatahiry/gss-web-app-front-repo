import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, ChevronLeft } from 'lucide-react'
import Button from '../../components/ui/Button'
import CheckoutStepper from '../../components/checkout/CheckoutStepper'
import CartReviewStep from '../../components/checkout/CartReviewStep'
import PaymentStep from '../../components/checkout/PaymentStep'
import PaymentProcessingDialog from '../../components/checkout/PaymentProcessingDialog'
import DeliveryStep from '../../components/checkout/DeliveryStep'
import OrderSummary from '../../components/checkout/OrderSummary'
import CartTotals from '../../components/checkout/CartTotals'
import { useCart } from '../../context/cartContext'
import { formatAriary } from '../../utils/formatPrice'
import { scrollToTop } from '../../utils/scrollToTop'
import { checkoutStepper } from '../../checkout/checkoutStepper'
import {
  clearPendingCheckout,
  readPendingCheckout,
  writePendingCheckout,
} from '../../checkout/pendingCheckout'
import { cancelOrder } from '../../services/checkout'

const SECTION_TITLES = {
  panier: 'Panier',
  paiement: 'Méthodes de paiement',
  livraison: 'Livraison',
}

function buildKey(seed) {
  const chunk = () =>
    Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, 'X')

  return `GSS-${String(seed).padStart(3, '0')}-${chunk()}-${chunk()}`
}

/* Identifies the cart lines a payment attempt was created for. A pending order
   whose snapshot no longer matches must not be resumed: the amount would be
   stale. */
function cartSignature(items) {
  return (items ?? [])
    .map((item) => `${item.id}:${item.quantity}`)
    .sort()
    .join('|')
}

/**
 * Inner checkout surface. It lives inside `Stepper.Root` so it can read the
 * flow with `useStepperContext()` and drive it from the page actions.
 */
function CheckoutFlow() {
  const stepper = checkoutStepper.useStepperContext()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { items, subtotal } = useCart()
  const [pending, setPending] = useState(() => readPendingCheckout())
  const [paymentMethod, setPaymentMethod] = useState(
    () => pending?.method ?? null
  )
  const [paymentDetails, setPaymentDetails] = useState(() => ({
    phone: pending?.phone ?? '',
  }))
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [paymentDetailsValid, setPaymentDetailsValid] = useState(false)
  const [order, setOrder] = useState(null)
  const advancedRef = useRef(false)
  const resumedRef = useRef(false)

  const officialTotal = items.reduce(
    (sum, item) =>
      sum + (item.originalPrice ?? item.salePrice ?? 0) * item.quantity,
    0
  )
  const discount = Math.max(0, officialTotal - subtotal)

  const stepId = stepper.current.id
  const passer = searchParams.get('passer')
  const paymentReady = Boolean(paymentMethod) && paymentDetailsValid

  /* Persist the running attempt so a closed dialog (or a reload) resumes the
     same order instead of creating a second payment. `items` is snapshotted
     for the delivery keys. */
  const rememberPending = useCallback(
    (payload) => {
      if (!payload) {
        clearPendingCheckout()
        setPending(null)
        return
      }

      const fallback = {
        checkout: payload.checkout,
        method: payload.method ?? null,
        phone: payload.phone ?? '',
        items,
      }

      setPending(writePendingCheckout({ ...payload, items }) ?? fallback)
    },
    [items]
  )

  useEffect(() => {
    scrollToTop()
  }, [stepId])

  /* A pending payment survives the dialog being closed: open it again as soon
     as the payment step is reached (including after a reload). */
  useEffect(() => {
    if (resumedRef.current || stepId !== 'paiement' || !pending) return

    resumedRef.current = true
    setPaymentOpen(true)
  }, [pending, stepId])

  /* Editing the cart invalidates the running attempt: the saved snapshot no
     longer matches, so resuming it would show a stale amount. */
  useEffect(() => {
    if (!pending) return
    if (cartSignature(pending.items) === cartSignature(items)) return

    clearPendingCheckout()
    setPending(null)
  }, [items, pending])

  /* The drawer's "Payer" asks for the payment step. A linear flow cannot jump
     over the cart, so we validate it first; `onChange` then rewrites the URL. */
  useEffect(() => {
    if (!passer) {
      advancedRef.current = false
      return
    }

    if (advancedRef.current || stepId !== 'panier') return

    advancedRef.current = true

    if (items.length === 0) {
      setSearchParams({ etape: 'panier' }, { replace: true })
      return
    }

    stepper.next()
  }, [items.length, passer, setSearchParams, stepId, stepper])

  /* The payment step is meaningless with an empty cart. */
  useEffect(() => {
    if (stepId === 'paiement' && items.length === 0) {
      clearPendingCheckout()
      setPending(null)
      stepper.goTo('panier')
    }
  }, [items.length, stepId, stepper])

  const confirmPayment = () => {
    if (!paymentReady) return

    setPaymentOpen(true)
  }

  /* Going back abandons the attempt. The provider expires unpaid orders, so
     the cancel is best-effort and must never block the navigation. */
  const leavePayment = () => {
    if (pending?.checkout?.reference) {
      void cancelOrder(pending.checkout.reference).catch(() => {})
    }

    clearPendingCheckout()
    setPending(null)
    stepper.prev()
  }

  const handlePaymentSuccess = (checkout) => {
    const snapshot = pending?.items ?? []
    const deliveryItems =
      checkout.delivery?.items ?? (snapshot.length > 0 ? snapshot : items)

    setOrder({
      reference: checkout.reference,
      method: paymentMethod,
      officialTotal,
      discount,
      total: checkout.total ?? subtotal,
      items: deliveryItems.map((item) => ({
        ...item,
        key: item.key ?? buildKey(item.id),
      })),
      payment: checkout,
    })

    clearPendingCheckout()
    setPending(null)
    setPaymentOpen(false)
    stepper.next()
  }

  const isCartStep = stepId === 'panier'
  const isDelivery = stepId === 'livraison' && Boolean(order)
  const isStepOneEmpty = isCartStep && items.length === 0
  const hasSideColumn =
    stepId === 'paiement' || (isCartStep && !isStepOneEmpty)

  return (
    <>
      <CheckoutStepper />

      <div
        className={
          hasSideColumn
            ? 'mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-8'
            : 'mt-8'
        }
      >
        <section className="min-w-0" aria-labelledby="checkout-section-title">
          <div className="flex items-start justify-between gap-3">
            <h1
              id="checkout-section-title"
              className="font-display text-lg font-semibold text-white"
            >
              {SECTION_TITLES[stepId]}
            </h1>

            {stepId === 'paiement' && (
              <button
                type="button"
                onClick={leavePayment}
                className="inline-flex shrink-0 items-center gap-1 pt-1 font-body text-xs text-white/60 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas lg:hidden"
              >
                <ChevronLeft size={14} strokeWidth={2.5} />
                Retour
              </button>
            )}
          </div>

          <div className="mt-4">
            {isCartStep && <CartReviewStep />}
            {stepId === 'paiement' && (
              <PaymentStep
                value={paymentMethod}
                initialPhone={paymentDetails.phone}
                onChange={(method) => {
                  setPaymentMethod(method)
                  setPaymentDetails({ phone: '' })
                  setPaymentDetailsValid(false)

                  if (pending) {
                    clearPendingCheckout()
                    setPending(null)
                  }
                }}
                onValidityChange={setPaymentDetailsValid}
                onDetailsChange={(details) => {
                  setPaymentDetails(details)

                  /* The attempt is tied to the number it was created with:
                     editing it means starting a new payment. */
                  if (pending) {
                    clearPendingCheckout()
                    setPending(null)
                  }
                }}
              />
            )}
            {isDelivery && <DeliveryStep order={order} />}
          </div>

          {isDelivery && (
            <div className="mt-6">
              <Button
                variant="primary"
                className="w-full sm:w-auto"
                onClick={() => navigate('/')}
              >
                Retour à la boutique
              </Button>
            </div>
          )}
        </section>

        {isCartStep && !isStepOneEmpty && (
          <CartTotals
            officialTotal={officialTotal}
            discount={discount}
            total={subtotal}
          >
            <Button
              variant="primary"
              className="w-full"
              onClick={() => stepper.next()}
            >
              Continuer vers le paiement
              <ArrowRight size={16} strokeWidth={2.5} />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="mt-2 w-full"
              onClick={() => navigate('/search')}
            >
              <ChevronLeft size={16} strokeWidth={2.5} />
              Continuer mes achats
            </Button>
          </CartTotals>
        )}

        {stepId === 'paiement' && (
          <OrderSummary
            items={items}
            officialTotal={officialTotal}
            discount={discount}
            total={subtotal}
          >
            <div className="hidden lg:block">
              <Button
                variant="primary"
                className="w-full"
                disabled={!paymentReady}
                onClick={confirmPayment}
              >
                Confirmer et payer
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="mt-2 w-full"
                onClick={leavePayment}
              >
                <ChevronLeft size={16} strokeWidth={2.5} />
                Retour au panier
              </Button>
            </div>
          </OrderSummary>
        )}
      </div>

      {stepId === 'paiement' && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-surface-deep/95 px-4 py-3 backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
            <div>
              <p className="font-display text-[10px] font-medium uppercase tracking-[0.14em] text-white/50">
                Total
              </p>
              <p className="font-body text-base font-bold text-white">
                {formatAriary(subtotal)} Ar
              </p>
            </div>

            <Button
              variant="primary"
              className="min-w-32"
              disabled={!paymentReady}
              onClick={confirmPayment}
            >
              Payer
            </Button>
          </div>
        </div>
      )}

      <PaymentProcessingDialog
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        initialCheckout={pending?.checkout ?? null}
        onPendingChange={rememberPending}
        method={paymentMethod}
        phone={paymentDetails.phone}
        items={items}
        subtotal={subtotal}
        onSuccess={handlePaymentSuccess}
      />
    </>
  )
}

/**
 * Single checkout surface shared by the drawer's "Voir panier" and "Payer"
 * actions. The step lives in `?etape=` and Stepperize owns the linear flow,
 * so browser history, invalid steps and progress state stay consistent.
 */
function CheckoutPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const rawStep = searchParams.get('etape')

  /* Canonical URL for the first step. */
  useEffect(() => {
    if (!rawStep) {
      setSearchParams({ etape: 'panier' }, { replace: true })
    }
  }, [rawStep, setSearchParams])

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
      <checkoutStepper.Stepper.Root
        linear
        step={rawStep}
        onChange={(snapshot) => {
          if (snapshot.step === rawStep) return

          /* The drawer's intent URL is an intermediate stop: replace it so
             the back button does not replay the automatic move. */
          setSearchParams(
            { etape: snapshot.step },
            { replace: Boolean(searchParams.get('passer')) }
          )
        }}
        onInvalidStep={(current) => {
          /* A direct link to the payment step is a "pay now" intent: seed the
             linear flow from the cart instead of bouncing the visitor. */
          if (rawStep === 'paiement') {
            setSearchParams(
              { etape: 'panier', passer: 'paiement' },
              { replace: true }
            )
            return
          }

          setSearchParams({ etape: current }, { replace: true })
        }}
        messages={{
          complete: 'Terminée',
          pending: 'À venir',
          invalid: 'Erreur',
        }}
        aria-label="Commande"
      >
        <CheckoutFlow />
      </checkoutStepper.Stepper.Root>
    </div>
  )
}

export default CheckoutPage
