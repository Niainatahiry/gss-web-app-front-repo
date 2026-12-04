import { ChevronLeft, ChevronRight } from 'lucide-react'
import Button from './Button'
import { cn } from '../../lib/cn'

function Pagination({ page, totalPages, onChange, className }) {
  if (totalPages <= 1) return null

  return (
    <nav
      aria-label="Pagination"
      className={cn('mt-8 flex flex-wrap items-center justify-center gap-3', className)}
    >
      <Button
        variant="outline"
        size="md"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft size={18} />
        Précédent
      </Button>

      <span className="font-body text-sm text-white/60">
        Page <span className="font-semibold text-white/90">{page}</span> sur {totalPages}
      </span>

      <Button
        variant="outline"
        size="md"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Suivant
        <ChevronRight size={18} />
      </Button>
    </nav>
  )
}

export default Pagination
