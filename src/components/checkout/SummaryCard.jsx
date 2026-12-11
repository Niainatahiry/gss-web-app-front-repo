import { cn } from '../../lib/cn'

/**
 * Dark panel used inside the summary column. The order summary is split into
 * two of these (items, then price + actions) instead of one card with a
 * divider.
 */
function SummaryCard({ className, children }) {
  return (
    <div className={cn('rounded-card bg-surface p-5', className)}>
      {children}
    </div>
  )
}

export default SummaryCard
