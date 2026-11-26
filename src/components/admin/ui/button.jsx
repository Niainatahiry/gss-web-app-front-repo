import { Slot } from '@radix-ui/react-slot'
import { cva } from 'class-variance-authority'
import { cn } from '../../../lib/cn'

/**
 * shadcn/ui button — variantes standard, couleurs sémantiques de l'admin.
 * `asChild` permet de rendre un <Link> avec le même style.
 */
const buttonVariants = cva(
  [
    'inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap',
    'rounded-control font-body text-sm font-medium transition-colors',
    'outline-none focus-visible:ring-2 focus-visible:ring-admin-ring/40',
    'disabled:pointer-events-none disabled:opacity-50',
    '[&_svg]:pointer-events-none [&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        default: 'bg-admin-primary text-white shadow-sm hover:bg-blue-700',
        secondary: 'bg-admin-muted text-slate-900 hover:bg-slate-200',
        outline: 'border border-admin-border bg-admin-card text-slate-700 shadow-sm hover:bg-admin-muted hover:text-slate-900',
        ghost: 'text-slate-600 hover:bg-admin-muted hover:text-slate-900',
        destructive: 'bg-admin-danger text-white shadow-sm hover:bg-red-700',
        link: 'text-admin-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 px-3 text-xs',
        lg: 'h-10 px-6',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export function Button({ className, variant, size, asChild = false, ...props }) {
  const Comp = asChild ? Slot : 'button'
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />
}

export default Button
