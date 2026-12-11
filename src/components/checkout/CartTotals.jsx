import PriceBreakdown from './PriceBreakdown'
import SummaryCard from './SummaryCard'
import SummaryShell from './SummaryShell'

/**
 * Compact price card for the cart step. It replaces the full order summary:
 * the customer already sees the items above, so only the totals are repeated.
 */
function CartTotals({ officialTotal, discount, total, children }) {
  return (
    <SummaryShell>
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

export default CartTotals
