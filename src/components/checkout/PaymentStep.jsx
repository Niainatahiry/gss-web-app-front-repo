import { Fragment, useEffect, useRef, useState } from 'react'
import TextField from '../ui/TextField'
import { cn } from '../../lib/cn'
import mvolaLogo from '../../assets/payment/mvola-icon.png?url'
import orangeMoneyLogo from '../../assets/payment/orange-money-icon.png?url'
import airtelLogo from '../../assets/payment/airtel-money-icon.png?url'
import visaLogo from '../../assets/payment/visa.svg?url'
import paypalLogo from '../../assets/payment/paypal-icon.svg?url'

const MOBILE_METHODS = new Set(['mvola', 'orange-money', 'airtel-money'])
const CURRENT_YEAR = new Date().getFullYear()
const CURRENT_MONTH = new Date().getMonth() + 1

/* Dark field for the checkout forms, scoped here so the shared TextField stays
   unchanged on the auth screens. */
/* The active state sits between `surface` and `surface-raised`: `surface-raised`
   is the same tone as the selected card behind it, which made the field blend
   into the panel. This intermediate lift keeps the field distinct while still
   being clearly darker than the card. */
const DARK_FIELD =
  'bg-surface text-white caret-white placeholder:text-white/40 hover:bg-[#1D4351] focus:bg-[#1D4351] focus:hover:bg-[#1D4351]'

const PAYMENT_METHODS = [
  {
    id: 'mvola',
    label: 'MVola',
    description: 'Mobile Money — Telma',
    logo: mvolaLogo,
    tileClass: 'bg-black',
  },
  {
    id: 'orange-money',
    label: 'Orange Money',
    description: 'Mobile Money — Orange',
    logo: orangeMoneyLogo,
    tileClass: 'bg-[#ff7900]',
  },
  {
    id: 'airtel-money',
    label: 'Airtel Money',
    description: 'Mobile Money — Airtel',
    logo: airtelLogo,
    tileClass: 'bg-white',
  },
  {
    id: 'card',
    label: 'Carte bancaire',
    description: 'Visa',
    logo: visaLogo,
    tileClass: 'bg-white p-1.5',
    paddedLogo: true,
    disabled: true,
    soon: true,
  },
  {
    id: 'paypal',
    label: 'PayPal',
    description: 'Paiement international',
    logo: paypalLogo,
    tileClass: 'bg-white p-1.5',
    paddedLogo: true,
    disabled: true,
    soon: true,
  },
]

function digits(value) {
  return value.replace(/\D/g, '')
}

function formatCardNumber(value) {
  return digits(value)
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, '$1 ')
}

function formatExpiry(value) {
  const valueDigits = digits(value).slice(0, 4)
  return valueDigits.length > 2
    ? `${valueDigits.slice(0, 2)}/${valueDigits.slice(2)}`
    : valueDigits
}

function isExpiryValid(value) {
  const match = /^(\d{2})\/(\d{2})$/.exec(value)
  if (!match) return false

  const month = Number(match[1])
  const year = 2000 + Number(match[2])

  if (month < 1 || month > 12) return false

  return (
    year > CURRENT_YEAR || (year === CURRENT_YEAR && month >= CURRENT_MONTH)
  )
}

function isPaymentValid(method, phone, card) {
  if (!method) return false
  if (method === 'paypal') return true
  if (MOBILE_METHODS.has(method)) return digits(phone).length === 10

  if (method === 'card') {
    return (
      digits(card.number).length === 16 &&
      card.name.trim().length >= 2 &&
      isExpiryValid(card.expiry) &&
      digits(card.cvc).length === 3
    )
  }

  return false
}

/**
 * Step 2 — payment method choice. The selected method expands inline with the
 * fields it needs: phone number for mobile money, card details for Visa, and
 * a redirect note for PayPal.
 */
function PaymentStep({
  value,
  initialPhone = '',
  onChange,
  onValidityChange,
  onDetailsChange,
}) {
  const [phone, setPhone] = useState(initialPhone)
  const [card, setCard] = useState({
    number: '',
    name: '',
    expiry: '',
    cvc: '',
  })
  const [touched, setTouched] = useState({})
  const previousValueRef = useRef(value)

  const formValid = isPaymentValid(value, phone, card)

  useEffect(() => {
    /* Skip the mount run: a resumed payment must keep its restored phone. */
    if (previousValueRef.current === value) return

    previousValueRef.current = value
    setPhone('')
    setCard({ number: '', name: '', expiry: '', cvc: '' })
    setTouched({})
  }, [value])

  useEffect(() => {
    onValidityChange(formValid)
  }, [formValid, onValidityChange, value])

  const selectMethod = (method) => {
    if (method.disabled) return

    setPhone('')
    setCard({ number: '', name: '', expiry: '', cvc: '' })
    setTouched({})
    onDetailsChange?.({ phone: '' })
    onChange(method.id)
  }

  const markTouched = (field) => {
    setTouched((current) => ({ ...current, [field]: true }))
  }

  const phoneError =
    touched.phone && digits(phone).length !== 10
      ? 'Entrez un numéro à 10 chiffres.'
      : undefined
  const numberError =
    touched.number && digits(card.number).length !== 16
      ? 'Entrez un numéro de carte à 16 chiffres.'
      : undefined
  const nameError =
    touched.name && card.name.trim().length < 2
      ? 'Entrez le nom du titulaire.'
      : undefined
  const expiryError =
    touched.expiry && !isExpiryValid(card.expiry)
      ? 'Date invalide (MM/AA).'
      : undefined
  const cvcError =
    touched.cvc && digits(card.cvc).length !== 3
      ? '3 chiffres.'
      : undefined

  const renderDetails = () => {
    if (MOBILE_METHODS.has(value)) {
      return (
        <div>
          <TextField
            id="mobile-phone"
            label="Numéro de téléphone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="034 00 000 00"
            required
            className="mt-4"
            inputClassName={DARK_FIELD}
            value={phone}
            onChange={(event) => {
              setPhone(event.target.value)
              onDetailsChange?.({ phone: event.target.value })
            }}
            onBlur={() => markTouched('phone')}
            error={phoneError}
          />

          <p className="mt-2 font-body text-xs text-white/55">
            Les frais Mobile Money seront ajoutés au total final.
          </p>
        </div>
      )
    }
    if (value === 'card') {
      return (
        <div className="mt-4 space-y-4">
          <TextField
            id="card-name"
            label="Nom du titulaire"
            autoComplete="cc-name"
            placeholder="Nom Prénom"
            required
            inputClassName={DARK_FIELD}
            value={card.name}
            onChange={(event) =>
              setCard((current) => ({ ...current, name: event.target.value }))
            }
            onBlur={() => markTouched('name')}
            error={nameError}
          />

          <TextField
            id="card-number"
            label="Numéro de carte"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="4242 4242 4242 4242"
            required
            inputClassName={DARK_FIELD}
            value={card.number}
            onChange={(event) =>
              setCard((current) => ({
                ...current,
                number: formatCardNumber(event.target.value),
              }))
            }
            onBlur={() => markTouched('number')}
            error={numberError}
          />

          <div className="grid grid-cols-2 gap-4">
            <TextField
              id="card-expiry"
              label="Expiration"
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="MM/AA"
              required
              inputClassName={DARK_FIELD}
              value={card.expiry}
              onChange={(event) =>
                setCard((current) => ({
                  ...current,
                  expiry: formatExpiry(event.target.value),
                }))
              }
              onBlur={() => markTouched('expiry')}
              error={expiryError}
            />

            <TextField
              id="card-cvc"
              label="CVC"
              inputMode="numeric"
              autoComplete="cc-csc"
              placeholder="123"
              required
              inputClassName={DARK_FIELD}
              value={card.cvc}
              onChange={(event) =>
                setCard((current) => ({
                  ...current,
                  cvc: digits(event.target.value).slice(0, 3),
                }))
              }
              onBlur={() => markTouched('cvc')}
              error={cvcError}
            />
          </div>
        </div>
      )
    }

    if (value === 'paypal') {
      return (
        <p className="mt-4 font-body text-sm text-white/65">
          Vous serez redirigé vers PayPal pour finaliser le paiement.
        </p>
      )
    }

    return null
  }

  return (
    <div>
      <fieldset>
        <legend className="sr-only">Mode de paiement</legend>

        <div className="flex flex-col gap-3">
          {PAYMENT_METHODS.map((method) => {
            const selected = value === method.id
            const disabled = Boolean(method.disabled)

            return (
              <Fragment key={method.id}>
                <div
                  className={cn(
                    'rounded-card border p-3.5 transition-colors duration-200 ease-material',
                    selected
                      ? 'border-white/25 bg-white/[0.10]'
                      : 'border-transparent bg-white/[0.04]',
                    disabled ? 'opacity-55' : 'hover:bg-white/[0.06]'
                  )}
                >
                  <label
                    className={cn(
                      'relative flex items-center gap-4',
                      disabled ? 'cursor-not-allowed' : 'cursor-pointer'
                    )}
                  >
                    <input
                      type="radio"
                      name="payment-method"
                      value={method.id}
                      checked={selected}
                      disabled={disabled}
                      onChange={() => selectMethod(method)}
                      className="peer sr-only"
                    />

                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-control opacity-0 ring-2 ring-white ring-offset-2 ring-offset-canvas peer-focus-visible:opacity-100"
                    />

                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-control',
                        method.tileClass
                      )}
                    >
                      <img
                        src={method.logo}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className={cn(
                          method.paddedLogo
                            ? 'max-h-full max-w-full object-contain'
                            : 'h-full w-full object-cover'
                        )}
                      />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="block font-display text-sm font-semibold text-white">
                          {method.label}
                        </span>
                        {method.soon && (
                          <span className="rounded-full bg-white/10 px-2 py-0.5 font-body text-[10px] uppercase tracking-[0.08em] text-white/50">
                            Bientôt
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block font-body text-xs text-white/65">
                        {method.description}
                      </span>
                    </span>
                  </label>

                  {selected && renderDetails()}
                </div>
              </Fragment>
            )
          })}
        </div>
      </fieldset>

      {!value && (
        <p className="mt-3 font-body text-xs text-white/65">
          Sélectionnez un mode de paiement pour continuer.
        </p>
      )}
    </div>
  )
}

export default PaymentStep
