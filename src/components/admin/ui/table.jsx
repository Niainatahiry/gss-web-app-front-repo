import { cn } from '../../../lib/cn'

export function Table({ className, children }) {
  return (
    <div className={cn('overflow-x-auto', className)}>
      <table className="min-w-full divide-y divide-admin-border font-body text-sm">{children}</table>
    </div>
  )
}

export function Th({ children, className }) {
  return (
    <th
      scope="col"
      className={cn(
        'whitespace-nowrap bg-slate-50 px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-admin-muted-foreground',
        className
      )}
    >
      {children}
    </th>
  )
}

export function Td({ children, className }) {
  return <td className={cn('px-4 py-3 align-middle text-slate-700', className)}>{children}</td>
}

export default Table
