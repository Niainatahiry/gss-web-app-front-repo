import { cn } from '../../../lib/cn'

export function Label({ className, ...props }) {
  return (
    <span
      className={cn(
        'mb-1.5 block font-body text-xs font-semibold uppercase tracking-wide text-admin-muted-foreground',
        className
      )}
      {...props}
    />
  )
}

export default Label
