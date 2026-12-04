import Card from './Card'

/**
 * Placeholder card shown while a product page is loading.
 *
 * Mirrors ProductCard's proportions (image on the top 54%, info panel on the
 * bottom 46%) so the grid keeps the exact same footprint when the real data
 * arrives.
 */
function ProductCardSkeleton() {
  return (
    <Card
      radius="sm"
      aria-hidden="true"
      className="relative aspect-[8/13] w-full overflow-hidden"
    >
      <span className="image-skeleton absolute inset-x-0 top-0 h-[54%]" />

      <div className="absolute inset-x-0 bottom-0 flex h-[46%] flex-col justify-between bg-tertiary-400 p-3">
        <div className="space-y-1.5">
          <span className="image-skeleton relative block h-2.5 w-4/5 rounded-sm" />
          <span className="image-skeleton relative block h-2.5 w-3/5 rounded-sm" />
        </div>

        <div className="flex items-end justify-between gap-2">
          <span className="image-skeleton relative block h-3.5 w-1/2 rounded-sm" />
          <span className="image-skeleton relative block size-5 rounded-sm" />
        </div>
      </div>
    </Card>
  )
}

export default ProductCardSkeleton
