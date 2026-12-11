import { ShoppingCart } from 'lucide-react'
import IconButton from './IconButton'

export default function ShoppingCartButton({
  count = 3,
  onClick,
  expanded = false,
}) {
  return (
    <IconButton
      onClick={onClick}
      aria-label={`Panier, ${count} articles`}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      className="group relative w-9 h-9 bg-tertiary-550 hover:bg-tertiary-500"
    >
      <ShoppingCart size={18} strokeWidth={2} className="group-hover:text-white transition-colors" />
      {count > 0 && (
        <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-secondary ring-2 ring-primary-600" />
      )}
    </IconButton>
  )
}
