import { formatAriary } from '../../utils/formatPrice'
import { cn } from '../../lib/cn'

/**
 * Official price / discount / total, shared by the cart step and the payment
 * summary so the price story reads the same everywhere.
 */
function PriceBreakdown({ officialTotal, discount, total, className }) {
  return (
    <dl className={cn('space-y-2 font-body text-sm', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <dt className="text-white/65">Prix officiel</dt>
        <dd className="text-white/85">{formatAriary(officialTotal)} Ar</dd>
      </div>

      <div className="flex items-baseline justify-between gap-3">
        <dt className="text-white/65">Réduction</dt>
        <dd className={discount > 0 ? 'text-tertiary-200' : 'text-white/85'}>
          {discount > 0 ? `-${formatAriary(discount)} Ar` : '0 Ar'}
        </dd>
      </div>

      <div className="flex items-baseline justify-between gap-3 pt-2">
        <dt className="font-display text-[11px] font-medium uppercase tracking-[0.14em] text-white/65">
          Total
        </dt>
        <dd className="font-body text-xl font-bold text-white">
          {formatAriary(total)} Ar
        </dd>
      </div>
    </dl>
  )
}

export default PriceBreakdown
