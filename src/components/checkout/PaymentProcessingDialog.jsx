import { useCallback, useEffect, useRef, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import {
  AlertTriangle,
  Check,
  Copy,
  Loader2,
  X,
} from 'lucide-react'
import Button from '../ui/Button'
import IconButton from '../ui/IconButton'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../ui/Dialog'
import { cn } from '../../lib/cn'
import { formatAriary } from '../../utils/formatPrice'
import { writeToClipboard } from '../../utils/clipboard'
import {
  cancelOrder,
  createCheckout,
  forceMockStatus,
  getOrderStatus,
  isMockCheckout,
} from '../../services/checkout'

const MOBILE_METHODS = new Set(['mvola', 'orange-money', 'airtel-money'])
const POLL_INTERVAL_MS = 2500

function formatPhone(value) {
  const digits = String(value ?? '').replace(/\D/g, '')
  if (digits.length !== 10) return value ?? ''
  return `${digits.slice(0, 3)} ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8, 10)}`
}

/**
 * Payment processing dialog.
 *
 * Step 1 of the checkout integration uses the mock transport from
 * `services/checkout.js`. The dialog is transport-agnostic: it only knows the
 * `createCheckout` / `getOrderStatus` / `cancelOrder` contract, so switching to
 * the real backend later does not change this component.
 */
function PaymentProcessingDialog({
  open,
  onOpenChange,
  initialCheckout = null,
  onPendingChange,
  method,
  phone,
  items,
  subtotal,
  onSuccess,
}) {
  const [status, setStatus] = useState('idle')
  const [checkout, setCheckout] = useState(null)
  const [error, setError] = useState(null)
  const [cancelError, setCancelError] = useState(null)
  const [cancelling, setCancelling] = useState(false)
  const [copied, setCopied] = useState(false)

  const startedRef = useRef(false)
  const copyTimerRef = useRef(null)

  const isMobileMoney = MOBILE_METHODS.has(method)
  const isCreating = status === 'creating'

  const reset = useCallback(() => {
    setStatus('idle')
    setCheckout(null)
    setError(null)
    setCancelError(null)
    setCancelling(false)
    setCopied(false)
    startedRef.current = false
    clearTimeout(copyTimerRef.current)
  }, [])

  const startCheckout = useCallback(async () => {
    setStatus('creating')
    setError(null)
    setCheckout(null)

    try {
      const data = await createCheckout({ items, method, phone, subtotal })
      setCheckout(data)
      setStatus(data.status ?? 'pending')
      onPendingChange?.({ checkout: data, method, phone })
    } catch (caught) {
      const message =
        caught?.response?.data?.message ??
        caught?.message ??
        'Impossible de créer le paiement.'
      setError(message)
      setStatus('error')
    }
  }, [items, method, onPendingChange, phone, subtotal])

  /* Normalise a fetched status into the states the dialog renders. A missing or
     transient answer keeps the current state: the polling retries. The paid
     payload is merged into the checkout so backend-delivered keys reach the
     delivery step. */
  const readStatus = useCallback(async (reference) => {
    try {
      const result = await getOrderStatus(reference)
      if (!result?.status) return null

      if (result.status === 'paid') {
        setCheckout((current) => (current ? { ...current, ...result } : current))
        setStatus('paid')
      } else if (['failed', 'canceled', 'expired'].includes(result.status)) {
        setStatus(result.status)
      } else {
        setStatus('pending')
      }

      return result.status
    } catch {
      return null
    }
  }, [])

  /* On open: resume the saved attempt when there is one (no second checkout),
     otherwise create the payment. The ref guards against parent re-renders
     caused by `onPendingChange`. */
  useEffect(() => {
    if (!open) {
      reset()
      return
    }

    if (startedRef.current) return

    startedRef.current = true

    if (initialCheckout) {
      setCheckout(initialCheckout)
      setStatus('pending')
      void readStatus(initialCheckout.reference)
      return
    }

    void startCheckout()
  }, [initialCheckout, open, readStatus, reset, startCheckout])

  useEffect(() => {
    if (!open || !checkout || status !== 'pending') return undefined

    let cancelled = false

    const poll = async () => {
      try {
        const result = await getOrderStatus(checkout.reference)
        if (cancelled) return

        if (result.status === 'paid') {
          setCheckout((current) =>
            current ? { ...current, ...result } : current
          )
          setStatus('paid')
        } else if (['failed', 'canceled', 'expired'].includes(result.status)) {
          setStatus(result.status)
        }
      } catch {
        // A transient network error is ignored; the next tick retries.
      }
    }

    const interval = setInterval(poll, POLL_INTERVAL_MS)
    void poll()

    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [open, checkout, status])

  useEffect(() => () => clearTimeout(copyTimerRef.current), [])

  /* A terminal failure is no longer resumable: drop the saved attempt. */
  const isFailure = ['failed', 'expired', 'canceled'].includes(status)

  useEffect(() => {
    if (!open || !isFailure) return
    onPendingChange?.(null)
  }, [isFailure, onPendingChange, open])

  const handleOpenChange = (nextOpen) => {
    if (nextOpen) {
      onOpenChange(true)
      return
    }

    /* A paid order must reach the delivery step, even when the customer closes
       with the cross or Escape instead of the CTA. */
    if (status === 'paid' && checkout) {
      onSuccess?.(checkout)
      return
    }

    /* Closing is not cancelling: the order stays pending and can be resumed. */
    reset()
    onOpenChange(false)
  }

  const refreshStatus = async () => {
    if (!checkout) return
    await readStatus(checkout.reference)
  }

  /* Explicit cancellation. If the webhook already confirmed the payment, the
     provider refuses the cancel: we switch to the success state instead. */
  const cancelPayment = async () => {
    if (!checkout || cancelling) return

    setCancelling(true)
    setCancelError(null)

    try {
      const result = await cancelOrder(checkout.reference)

      if (result?.status === 'paid') {
        setStatus('paid')
        return
      }

      onPendingChange?.(null)
      reset()
      onOpenChange(false)
    } catch {
      const latest = await readStatus(checkout.reference)
      if (latest === 'paid') return

      setCancelError('Impossible d’annuler le paiement. Réessayez.')
    } finally {
      setCancelling(false)
    }
  }

  const copyCode = async () => {
    if (!checkout?.ussdCode) return

    try {
      await writeToClipboard(checkout.ussdCode)
      setCopied(true)
      clearTimeout(copyTimerRef.current)
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const retry = () => {
    void startCheckout()
  }

  const title =
    status === 'paid'
      ? 'Paiement effectué'
      : status === 'failed'
        ? 'Paiement échoué'
        : status === 'expired'
          ? 'Paiement expiré'
          : status === 'canceled'
            ? 'Paiement annulé'
            : status === 'error'
              ? 'Erreur de paiement'
              : 'Paiement en cours'

  /* Actions are grouped in one anchored bar, like the cart drawer footer:
     a quiet exit on the left, the single yellow CTA on the right. */
  const footer = (() => {
    if (status === 'creating' || status === 'idle') return null

    if (status === 'error' && !checkout) {
      return (
        <>
          <Button
            variant="ghost"
            className="flex-1"
            onClick={() => handleOpenChange(false)}
          >
            Fermer
          </Button>
          <Button variant="primary" className="flex-1" onClick={retry}>
            Réessayer
          </Button>
        </>
      )
    }

    if (status === 'paid') {
      return (
        <Button
          variant="primary"
          className="w-full"
          onClick={() => onSuccess?.(checkout)}
        >
          Voir ma livraison
        </Button>
      )
    }

    if (isFailure) {
      return (
        <>
          <Button
            variant="ghost"
            className="flex-1"
            onClick={() => handleOpenChange(false)}
          >
            Fermer
          </Button>
          <Button variant="primary" className="flex-1" onClick={retry}>
            Réessayer
          </Button>
        </>
      )
    }

    if (status === 'pending') {
      return (
        <Button
          variant="ghost"
          className="w-full"
          disabled={cancelling}
          onClick={cancelPayment}
        >
          {cancelling ? 'Annulation…' : 'Annuler le paiement'}
        </Button>
      )
    }

    return null
  })()

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="flex max-h-[90vh] max-w-lg flex-col overflow-hidden bg-menu-surface p-0"
        onPointerDownOutside={(event) => {
          if (isCreating) event.preventDefault()
        }}
        onEscapeKeyDown={(event) => {
          if (isCreating) event.preventDefault()
        }}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-white/10 px-5 py-4">
          <div className="min-w-0">
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription className="mt-1">
              {status === 'creating' ? (
                'Préparation du paiement sécurisé.'
              ) : status === 'pending' ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 size={13} className="animate-spin text-white/40" />
                  En attente de confirmation
                </span>
              ) : status === 'paid' ? (
                'Votre paiement a bien été effectué.'
              ) : (
                'Suivez les instructions ci-dessous.'
              )}
            </DialogDescription>
          </div>

          <DialogClose asChild>
            <IconButton
              variant="ghost"
              className="-mr-1 h-9 w-9"
              aria-label="Fermer"
              disabled={isCreating}
            >
              <X size={16} strokeWidth={2.5} />
            </IconButton>
          </DialogClose>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain scrollbar-slim px-5 py-4">
          {status === 'creating' && (
            <div className="flex flex-col items-center gap-3 py-10 text-white/60">
              <Loader2 className="h-7 w-7 animate-spin text-white/50" />
              <p className="font-body text-sm">
                Création du paiement sécurisé…
              </p>
            </div>
          )}

          {status === 'error' && !checkout && (
            <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
              <div className="flex items-start gap-2">
                <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            </div>
          )}

          {checkout && status !== 'creating' && (
            <div className="space-y-4">
              {status !== 'paid' && (
                <div className="rounded-card bg-surface-deep p-5">
                  <dl className="space-y-2.5 font-body text-sm">
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="text-white/65">Commande</dt>
                      <dd className="text-white/85">
                        {formatAriary(checkout.amount)} Ar
                      </dd>
                    </div>

                    {checkout.feeAmount > 0 && (
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-white/65">Frais Mobile Money</dt>
                        <dd className="text-white/85">
                          {formatAriary(checkout.feeAmount)} Ar
                        </dd>
                      </div>
                    )}

                    <div className="flex items-baseline justify-between gap-3 border-t border-white/10 pt-3">
                      <dt className="font-display text-[11px] font-medium uppercase tracking-[0.14em] text-white/65">
                        Total à envoyer
                      </dt>
                      <dd className="font-body text-2xl font-bold leading-none text-white">
                        {formatAriary(checkout.total)} Ar
                      </dd>
                    </div>
                  </dl>
                </div>
              )}

              {status !== 'paid' && checkout.recipient?.number && (
                <div className="flex items-center justify-between gap-3 px-1 font-body text-xs">
                  <span className="text-white/50">Bénéficiaire</span>
                  <span className="text-right text-white/85">
                    {checkout.recipient.name}
                    <span className="text-white/60">
                      {' '}
                      · {formatPhone(checkout.recipient.number)}
                    </span>
                  </span>
                </div>
              )}

              {status === 'pending' && isMobileMoney && (
                <>
                  {(checkout.ussdCode || checkout.qrPayload) && (
                    <div className="rounded-card bg-white/[0.04] p-4">
                      {checkout.ussdCode && (
                        <>
                          <p className="font-body text-xs font-semibold uppercase tracking-[0.12em] text-white/50">
                            Code USSD
                          </p>

                          <div className="mt-2 flex items-center gap-2">
                            <code className="min-w-0 flex-1 break-all rounded-control border border-white/10 bg-white/5 px-3 py-2 font-body text-sm font-medium tracking-wide text-white/90">
                              {checkout.ussdCode}
                            </code>

                            <IconButton
                              variant="outline"
                              className="h-9 w-9 shrink-0"
                              onClick={copyCode}
                              aria-label={
                                copied ? 'Code copié' : 'Copier le code USSD'
                              }
                            >
                              {copied ? (
                                <Check size={14} strokeWidth={2.5} />
                              ) : (
                                <Copy size={14} strokeWidth={2} />
                              )}
                            </IconButton>
                          </div>

                          <p className="mt-2 font-body text-xs leading-relaxed text-white/55">
                            Composez ce code depuis le téléphone{' '}
                            {formatPhone(phone)}. Ne modifiez pas le numéro ni
                            le montant.
                          </p>
                        </>
                      )}

                      {checkout.qrPayload && (
                        <div
                          className={cn(
                            'hidden flex-col items-center gap-2 sm:flex',
                            checkout.ussdCode &&
                              'mt-3 border-t border-white/10 pt-3'
                          )}
                        >
                          <div className="rounded-field bg-white p-2.5">
                            <QRCodeSVG
                              value={checkout.qrPayload}
                              size={160}
                              level="M"
                            />
                          </div>
                          <p className="font-body text-xs text-white/55">
                            Scannez ce QR pour payer.
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {cancelError && (
                    <p
                      role="alert"
                      className="rounded-card border border-red-500/30 bg-red-500/10 px-4 py-2.5 font-body text-xs text-red-200"
                    >
                      {cancelError}
                    </p>
                  )}

                  {isMockCheckout && import.meta.env.DEV && (
                    <div className="flex flex-wrap items-center justify-center gap-2 rounded-card border border-dashed border-white/10 p-2">
                      <span className="font-body text-[10px] uppercase tracking-[0.12em] text-white/35">
                        Mock
                      </span>

                      <button
                        type="button"
                        className="font-body text-xs text-white/60 underline-offset-2 hover:underline"
                        onClick={() => {
                          forceMockStatus(checkout.reference, 'paid')
                          void refreshStatus()
                        }}
                      >
                        Succès
                      </button>

                      <button
                        type="button"
                        className="font-body text-xs text-white/60 underline-offset-2 hover:underline"
                        onClick={() => {
                          forceMockStatus(checkout.reference, 'failed')
                          void refreshStatus()
                        }}
                      >
                        Échec
                      </button>

                      <button
                        type="button"
                        className="font-body text-xs text-white/60 underline-offset-2 hover:underline"
                        onClick={() => {
                          forceMockStatus(checkout.reference, 'expired')
                          void refreshStatus()
                        }}
                      >
                        Expiration
                      </button>
                    </div>
                  )}
                </>
              )}

              {status === 'paid' && (
                <div className="flex flex-col items-center gap-3 py-8 text-center">
                  <span className="grid h-14 w-14 place-items-center rounded-full bg-white/10 text-white">
                    <Check size={26} strokeWidth={3} />
                  </span>
                  <div>
                    <p className="font-display text-lg font-semibold text-white">
                      Paiement effectué
                    </p>
                    <p className="mt-1 font-body text-sm text-white/65">
                      Vos clés sont prêtes. Continuez vers la livraison pour les
                      récupérer.
                    </p>
                  </div>
                </div>
              )}

              {isFailure && (
                <div className="flex flex-col items-center gap-3 py-6 text-center">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-red-500/15 text-red-300">
                    <AlertTriangle size={24} strokeWidth={2.5} />
                  </span>

                  <div>
                    <p className="font-display text-base font-semibold text-white">
                      {status === 'expired'
                        ? 'Le code a expiré'
                        : status === 'canceled'
                          ? 'Paiement annulé'
                          : 'Le paiement a échoué'}
                    </p>
                    <p className="mt-1 font-body text-sm text-white/60">
                      {status === 'expired'
                        ? 'Générez un nouveau code pour réessayer.'
                        : 'Vous pouvez réessayer ou choisir un autre moyen de paiement.'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {footer && (
          <div className="shrink-0 border-t border-white/10 px-5 py-4">
            <div className="flex flex-col gap-2 sm:flex-row">{footer}</div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default PaymentProcessingDialog
