/**
 * Pending payment attempt, scoped to the browser session.
 *
 * The payment is validated asynchronously by the provider webhook, so a
 * customer can close the dialog while the order is still pending. Keeping the
 * attempt in `sessionStorage` lets the dialog resume the same order (status
 * check + polling) instead of creating a second one, and prevents an orphan
 * payment from being lost on a reload.
 *
 * `items` is a snapshot of the cart at checkout time: delivery keys must match
 * the games that were actually paid for, even if the cart changed afterwards.
 *
 * Everything is wrapped: storage can throw (privacy mode, quota) and a lost
 * attempt must never break the checkout page.
 */
const STORAGE_KEY = 'gss.checkout.pending'
const VERSION = 1

function getStorage() {
  if (typeof window === 'undefined') return null

  try {
    return window.sessionStorage
  } catch {
    return null
  }
}

export function readPendingCheckout() {
  const storage = getStorage()
  if (!storage) return null

  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return null

    const payload = JSON.parse(raw)
    if (payload?.v !== VERSION || !payload.checkout?.reference) return null

    return payload
  } catch {
    return null
  }
}

export function writePendingCheckout({ checkout, method, phone, items }) {
  const storage = getStorage()
  if (!storage) return null

  const payload = {
    v: VERSION,
    checkout,
    method: method ?? null,
    phone: phone ?? '',
    items: Array.isArray(items) ? items : [],
    savedAt: Date.now(),
  }

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(payload))
    return payload
  } catch {
    return null
  }
}

export function clearPendingCheckout() {
  const storage = getStorage()
  if (!storage) return

  try {
    storage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing to recover from: the attempt simply expires server-side.
  }
}
