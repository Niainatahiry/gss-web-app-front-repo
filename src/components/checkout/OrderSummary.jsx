import { formatAriary } from '../../utils/formatPrice'
import PriceBreakdown from './PriceBreakdown'
import SummaryCard from './SummaryCard'
import SummaryShell from './SummaryShell'

/**
 * Full order summary for the payment and delivery steps. Items and totals live
 * in two separate panels so no divider is needed.
 */
function OrderSummary({ items, officialTotal, discount, total, children }) {
  return (
    <SummaryShell>
      <SummaryCard>
        <ul className="max-h-64 divide-y divide-white/10 overflow-y-auto overscroll-contain scrollbar-slim pr-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <span className="min-w-0">
                <span
                  className="block truncate font-body text-sm text-white/90"
                  title={item.productName}
                >
                  {item.productName}
                </span>
                <span className="mt-0.5 block font-display text-[10px] font-medium uppercase tracking-[0.1em] text-white/65">
                  Qté {item.quantity}
                </span>
              </span>

              <span className="whitespace-nowrap font-body text-sm font-semibold text-white">
                {formatAriary((item.salePrice ?? 0) * item.quantity)} Ar
              </span>
            </li>
          ))}
        </ul>
      </SummaryCard>

      <SummaryCard className="bg-surface-deep">
        <PriceBreakdown
          officialTotal={officialTotal}
          discount={discount}
          total={total}
        />

        {children && <div className="mt-5">{children}</div>}
      </SummaryCard>
    </SummaryShell>
  )
}

export default OrderSummary
