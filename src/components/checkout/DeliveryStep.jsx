import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Mail } from 'lucide-react'
import IconButton from '../ui/IconButton'
import { writeToClipboard } from '../../utils/clipboard'

function KeyCard({ item }) {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const copyKey = async () => {
    try {
      await writeToClipboard(item.key)
      setCopied(true)
      clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <li className="rounded-card bg-white/[0.04] p-3.5">
      <div className="flex items-start gap-3">
        <img
          src={item.imageUrl}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-14 w-14 shrink-0 rounded-field object-cover"
        />

        <div className="min-w-0 flex-1">
          <p
            className="truncate font-body text-sm font-medium text-white"
            title={item.productName}
          >
            {item.productName}
          </p>
          <p className="mt-0.5 truncate font-display text-[10px] font-medium uppercase tracking-[0.1em] text-white/65">
            {item.platforms.join(' · ')}
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 rounded-control border border-white/10 bg-white/5 p-1.5 pl-3">
        <code
          aria-label={`Clé pour ${item.productName}`}
          className="min-w-0 flex-1 truncate font-mono text-sm text-secondary-100"
        >
          {item.key}
        </code>

        <IconButton
          variant="outline"
          className="h-8 w-8 shrink-0"
          onClick={copyKey}
          aria-label={copied ? 'Clé copiée' : `Copier la clé de ${item.productName}`}
        >
          {copied ? (
            <Check size={14} strokeWidth={2.5} />
          ) : (
            <Copy size={14} strokeWidth={2} />
          )}
        </IconButton>
      </div>

      <p
        role="status"
        aria-live="polite"
        className="mt-1.5 min-h-4 font-body text-xs text-tertiary-200"
      >
        {copied ? 'Clé copiée.' : ''}
      </p>
    </li>
  )
}

/**
 * Step 3 — delivery. Shows the demo keys and the delivery confirmation. The
 * keys only exist for the current order, so refreshing the page sends the
 * customer back to the payment step.
 */
function DeliveryStep({ order }) {
  return (
    <div>
      <div className="rounded-card bg-white/[0.04] p-5">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-secondary text-secondary-700">
            <Check size={20} strokeWidth={3} />
          </span>

          <div className="min-w-0">
            <h2 className="font-display text-lg font-semibold text-white">
              Commande confirmée
            </h2>
            <p className="mt-1 font-body text-sm text-white/70">
              Merci ! Vos clés sont prêtes. Copiez-les et conservez-les : elles
              ne seront plus affichées après avoir quitté cette page.
            </p>
            <p className="mt-2 font-mono text-xs text-white/65">
              Référence {order.reference}
            </p>
          </div>
        </div>
      </div>

      <h3 className="mt-6 font-display text-[11px] font-medium uppercase tracking-[0.16em] text-white/65">
        Vos clés
      </h3>

      <ul className="mt-3 space-y-3">
        {order.items.map((item) => (
          <KeyCard key={item.id} item={item} />
        ))}
      </ul>

      <div className="mt-5 flex items-start gap-3 rounded-card bg-white/[0.04] p-3.5">
        <Mail
          size={18}
          strokeWidth={2}
          className="mt-0.5 shrink-0 text-tertiary-200"
        />
        <p className="font-body text-sm text-white/65">
          Une copie de vos clés est également envoyée à l’adresse e-mail
          associée à votre compte.
        </p>
      </div>
    </div>
  )
}

export default DeliveryStep
