import api from './api'

/**
 * Checkout/payment service.
 *
 * `VITE_CHECKOUT_MODE` switches between:
 *  - `mock` (default): a self-contained fake GoalPay backend used by the UI
 *    while the Symfony checkout endpoints are being built;
 *  - `api`: the real backend (`POST /api/checkout`, `GET /api/orders/{ref}`,
 *    `POST /api/orders/{ref}/cancel`).
 *
 * The API transport is already wired so switching modes only requires setting
 * the env var once the backend lands.
 */
const CHECKOUT_MODE = (import.meta.env.VITE_CHECKOUT_MODE ?? 'mock').toLowerCase()

export const isMockCheckout = CHECKOUT_MODE !== 'api'

const MOCK_TTL_MS = 10 * 60 * 1000
const MOCK_POLL_DELAY_MS = 250

/** In-memory mock orders. Reset on a full page reload. */
const mockOrders = new Map()

const RECIPIENTS = {
  mvola: { name: 'ANGELO', number: '0344353339' },
  'orange-money': { name: 'ANGELO', number: '0344353339' },
  'airtel-money': { name: 'ANGELO', number: '0344353339' },
}

const MOBILE_METHODS = new Set(['mvola', 'orange-money', 'airtel-money'])

function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

function randomDigits(length) {
  let value = ''
  for (let index = 0; index < length; index += 1) {
    value += Math.floor(Math.random() * 10)
  }
  return value
}

function buildReference() {
  return `GSS-${Date.now().toString(36).toUpperCase()}-${randomDigits(4)}`
}

function buildUssdCode(method, total, recipientNumber) {
  switch (method) {
    case 'mvola':
      return `#111*1*2*${recipientNumber}*${total}*2*${randomDigits(4)}#`
    case 'orange-money':
      return `#144*1*1*${recipientNumber}*${recipientNumber}*${total}*2#`
    case 'airtel-money':
      return '*436*2*#'
    default:
      return null
  }
}

function computeAmount(items, fallbackAmount) {
  const fromItems = (items ?? []).reduce(
    (sum, item) => sum + (Number(item.salePrice) || 0) * (Number(item.quantity) || 1),
    0
  )

  return Math.max(0, Math.round(Number(fallbackAmount) || fromItems))
}

/**
 * Normalise a backend status to the four states the dialog understands.
 * The real backend can still use `processing`/`pending_payment` internally.
 */
function normalizeStatus(status) {
  if (status === 'processing' || status === 'pending_payment' || status === 'waiting') {
    return 'pending'
  }

  return status ?? 'pending'
}

export async function createCheckout({ items, method, phone, subtotal }) {
  if (!isMockCheckout) {
    const response = await api.post('/checkout', {
      items: (items ?? []).map((item) => ({
        catalogItemId: item.catalogItemId ?? item.id,
        quantity: item.quantity ?? 1,
      })),
      paymentMethod: method,
      phone,
    })

    return response.data
  }

  await delay(650)

  const amount = computeAmount(items, subtotal)
  const feeRate = MOBILE_METHODS.has(method) ? 0.02 : 0
  const feeAmount = Math.round(amount * feeRate)
  const total = amount + feeAmount
  const recipient = RECIPIENTS[method] ?? RECIPIENTS.mvola
  const ussdCode = buildUssdCode(method, total, recipient.number)
  const telUri = ussdCode ? `tel:${encodeURIComponent(ussdCode)}` : null
  const reference = buildReference()

  const checkout = {
    reference,
    method,
    amount,
    feeRate,
    feeAmount,
    total,
    currency: 'Ar',
    status: 'pending',
    expiresAt: new Date(Date.now() + MOCK_TTL_MS).toISOString(),
    recipient,
    ussdCode,
    telUri,
    qrPayload: telUri,
    checkoutUrl: null,
  }

  mockOrders.set(reference, {
    forcedStatus: null,
    canceled: false,
  })

  return checkout
}

export async function getOrderStatus(reference) {
  if (!isMockCheckout) {
    const response = await api.get(`/orders/${encodeURIComponent(reference)}`)
    const body = response.data ?? {}

    return {
      ...body,
      status: normalizeStatus(body.status),
    }
  }

  await delay(MOCK_POLL_DELAY_MS)

  const record = mockOrders.get(reference)

  if (!record) {
    return { reference, status: 'expired' }
  }

  if (record.canceled) {
    return { reference, status: 'canceled' }
  }

  if (record.forcedStatus) {
    return { reference, status: record.forcedStatus }
  }

  return { reference, status: 'pending' }
}

export async function cancelOrder(reference) {
  if (!isMockCheckout) {
    const response = await api.post(`/orders/${encodeURIComponent(reference)}/cancel`)
    return response.data
  }

  const record = mockOrders.get(reference)
  if (record) {
    record.canceled = true
  }

  return { reference, status: 'canceled' }
}

/**
 * Dev-only helper used by the mock dialog toolbar to force a terminal status.
 * No-op in API mode.
 */
export function forceMockStatus(reference, status) {
  if (!isMockCheckout) return

  const record = mockOrders.get(reference)
  if (record) {
    record.forcedStatus = status
  }
}
