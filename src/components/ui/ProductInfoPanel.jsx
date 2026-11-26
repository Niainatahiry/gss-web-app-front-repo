import { formatAriary } from '../../utils/formatPrice'
import { cn } from '../../lib/cn'

function ProductInfoPanel({
  productName,
  discount,
  originalPrice,
  salePrice,
  currency = 'AR',
  launcherLogo,
  inStock = true,
  className = '',
  fill = false,
  size = 'default'
}) {
  const isLarge = size === 'lg'

  // Never advertise a price or a discount for something we cannot sell.
  const available = inStock !== false
  const hasPrice = available && salePrice !== null && salePrice !== undefined
  const hasDiscount = available && discount !== null && discount !== undefined && discount > 0
  const hasOriginalPrice = available && originalPrice !== null && originalPrice !== undefined

  const titleSize = isLarge
    ? 'text-base @min-[220px]:text-lg'
    : 'text-xs @min-[190px]:text-base'
  const originalSize = isLarge
    ? 'text-sm @min-[220px]:text-base'
    : 'text-xs @min-[190px]:text-sm'
  const priceSize = isLarge ? 'text-base' : 'text-sm'
  const badgeSize = isLarge ? 'text-sm' : 'text-xs'
  const stockSize = isLarge ? 'text-sm' : 'text-xs'
  const logoSize = isLarge ? 'w-6 h-6' : 'w-5 h-5'

  return (
    <div
      className={cn(
        'bg-tertiary-400 p-2 @min-[190px]:p-3',
        fill && 'flex h-full flex-col',
        className
      )}
    >
      {fill ? (
        /* Fixed-height panel: title starts at the top and is clipped when
           it does not fit. The price row is pushed to the bottom below. */
        <div className="min-h-0 flex-1 overflow-hidden">
          <h3 className={cn('text-white font-semibold leading-[1.4] line-clamp-3', titleSize)}>
            {productName}
          </h3>
        </div>
      ) : (
        /* Legacy layout used by HeroGameCard. */
        <h3
          className={cn('text-white font-semibold leading-[1.4] line-clamp-3 mb-3', titleSize)}
          style={{ height: 'calc(1.4em * 3)' }}
        >
          {productName}
        </h3>
      )}

      {/* Price Row: Discount → Price → Logo */}
      <div
        className={cn(
          'flex items-stretch justify-between gap-2',
          fill && 'shrink-0'
        )}
      >
        {/* Left: Discount + Price */}
        <div className="flex items-center gap-2">
          {/* Discount Badge */}
          {hasDiscount && (
            <span className={cn('bg-secondary-100 flex items-center h-full text-secondary-700 font-bold px-2.5 py-0.5 rounded shrink-0', badgeSize)}>
              -{discount}%
            </span>
          )}

          {/* Prices */}
          <div className="flex flex-col">
            {hasOriginalPrice && (
              <span className={cn('text-white/50 line-through whitespace-nowrap', originalSize)}>
                {formatAriary(originalPrice)}
              </span>
            )}
            {hasPrice ? (
              <span className={cn('text-white font-bold whitespace-nowrap', priceSize)}>
                {formatAriary(salePrice)}&nbsp;{currency}
              </span>
            ) : (
              <span className={cn('text-white/70 font-semibold whitespace-nowrap', stockSize)}>
                Rupture de stock
              </span>
            )}
          </div>
        </div>

        {/* Right: Launcher Logo — bottom-end corner of the price row. */}
        {launcherLogo && (
          <div className="flex items-end">
            <img
              src={launcherLogo}
              alt="launcher"
              className={cn('object-contain shrink-0', logoSize)}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default ProductInfoPanel
