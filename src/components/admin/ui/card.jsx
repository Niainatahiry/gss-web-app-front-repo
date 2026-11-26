import { cn } from '../../../lib/cn'

export function Card({ className, ...props }) {
  return (
    <div
      className={cn(
        'rounded-card border border-admin-border bg-admin-card text-admin-foreground shadow-sm',
        'overflow-hidden',
        className
      )}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }) {
  return <div className={cn('flex flex-col gap-1 px-5 pt-5', className)} {...props} />
}

export function CardTitle({ className, ...props }) {
  return <h2 className={cn('font-body text-base font-semibold tracking-tight text-admin-foreground', className)} {...props} />
}

export function CardContent({ className, ...props }) {
  return <div className={cn('px-5 py-5', className)} {...props} />
}

export function CardFooter({ className, ...props }) {
  return <div className={cn('flex items-center gap-2 border-t border-admin-border px-5 py-4', className)} {...props} />
}

export default Card
