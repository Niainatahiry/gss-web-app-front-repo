import { cva } from 'class-variance-authority'
import { cn } from '../../../lib/cn'

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-body text-[11px] font-semibold uppercase tracking-wide ring-1 ring-inset',
  {
    variants: {
      variant: {
        default: 'bg-blue-50 text-blue-700 ring-blue-200',
        secondary: 'bg-admin-muted text-slate-700 ring-admin-border',
        outline: 'text-slate-700 ring-admin-border',
        success: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
        warning: 'bg-amber-50 text-amber-700 ring-amber-200',
        destructive: 'bg-red-50 text-red-700 ring-red-200',
        info: 'bg-sky-50 text-sky-700 ring-sky-200',
        accent: 'bg-violet-50 text-violet-700 ring-violet-200',
      },
    },
    defaultVariants: {
      variant: 'secondary',
    },
  }
)

export function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}

export default Badge
