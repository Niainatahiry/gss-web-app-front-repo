import Card from './Card'
import ImageWithSkeleton from './ImageWithSkeleton'
import { formatAriary } from '../../utils/formatPrice'

/**
 * Promo edition card — framed cover, product-type chip, edition-first title,
 * then a price band (discount chip left, prices right).
 *
 * Sizes are container-driven: the spotlight narrows these cards to ~195px on
 * lg, while mobile renders the very same markup at full width.
 */
function GameCardThirdType({
  productType,
  productName,
  edition,
  imageUrl,
  discount,
  originalPrice,
  salePrice,
  currency = 'AR',
}) {
  /* The edition differentiates the three cards of a promotion, so it leads;
     `productName` keeps the card self-explanatory out of its grid. */
  const title = [edition, productName].filter(Boolean).join(' ')

  const hasDiscount = discount !== null && discount !== undefined && discount > 0
  const hasSalePrice = salePrice !== null && salePrice !== undefined
  const hasOriginalPrice =
    originalPrice !== null &&
    originalPrice !== undefined &&
    originalPrice > 0 &&
    (!hasSalePrice || originalPrice > salePrice)

  return (
    <Card
      as="article"
      interactive
      radius="md"
      className="@container group relative flex h-full flex-col overflow-hidden bg-tertiary-400"
    >
      {/* Cover — inset frame, so the artwork reads as a mounted print inside
          the card instead of bleeding into the body. */}
      <div className="p-1.5">
        <div className="relative aspect-video overflow-hidden rounded-sm">
          <ImageWithSkeleton
            src={imageUrl}
            alt={title}
            width={640}
            height={360}
            loading="lazy"
            draggable={false}
            containerClassName="h-full w-full"
            className="transition-[opacity,transform] duration-500 group-hover:scale-[1.04] motion-reduce:group-hover:scale-100"
          />
          {/* Glass shine — sweeps across the artwork on hover, cover only */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 -translate-x-[250%] bg-linear-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[250%] motion-reduce:hidden"
          />
        </div>
      </div>

      {/* Body — type chip + edition-first title. The title reserves two lines
          so price bands stay aligned across the three cards of a promotion. */}
      <div className="flex min-w-0 flex-1 flex-col gap-2 px-2.5 pb-3 pt-2 @min-[220px]:gap-3 @min-[220px]:px-3 @min-[220px]:pb-4 @min-[220px]:pt-2.5 @min-[300px]:gap-4 @min-[300px]:px-4 @min-[300px]:pt-3">
        {productType && (
          <span className="w-fit max-w-full truncate rounded-sm bg-surface-deep px-2 py-1 text-[10px] font-semibold leading-none text-white @min-[220px]:px-2.5 @min-[220px]:py-1.5 @min-[220px]:text-[11px] @min-[300px]:text-xs @min-[380px]:px-3 @min-[380px]:py-2 @min-[380px]:text-sm">
            {productType}
          </span>
        )}

        <h3
          className="line-clamp-2 min-h-[2.75em] text-pretty font-body text-sm font-semibold leading-snug text-white @min-[220px]:text-base @min-[380px]:text-lg"
          title={title}
        >
          {title}
        </h3>
      </div>

      {/* Price band — discount chip left, prices right (sale leads). */}
      <div aria-hidden="true" className="mx-1.5 border-t border-tertiary-600/20" />

      <div className="flex items-center justify-between gap-2 px-2.5 py-2.5 @min-[220px]:px-3 @min-[220px]:py-3 @min-[300px]:px-4 @min-[380px]:py-3.5">
        {hasDiscount && (
          <span className="shrink-0 rounded-sm bg-secondary px-2 py-1 text-sm font-bold leading-none text-secondary-700 @min-[220px]:px-2.5 @min-[220px]:py-1.5 @min-[220px]:text-base @min-[380px]:px-3 @min-[380px]:py-2 @min-[380px]:text-lg">
            -{discount}&nbsp;%
          </span>
        )}

        <div className="ml-auto flex min-w-0 flex-col items-end text-right">
          {hasOriginalPrice && (
            <span className="text-[10px] leading-tight text-white line-through @min-[220px]:text-xs">
              <span className="sr-only">Prix initial&nbsp;: </span>
              {formatAriary(originalPrice)}
            </span>
          )}

          {hasSalePrice && (
            <span className="font-body text-lg font-bold leading-none text-white tabular-nums @min-[220px]:text-xl @min-[300px]:text-2xl @min-[380px]:text-3xl">
              {formatAriary(salePrice)}&nbsp;{currency}
            </span>
          )}
        </div>
      </div>
    </Card>
  )
}

export default GameCardThirdType
