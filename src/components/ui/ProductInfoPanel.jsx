import { formatAriary } from '../../utils/formatPrice'
import { cn } from '../../lib/cn'

function ProductInfoPanel({
  productName,
  discount,
  originalPrice,
  salePrice,
  currency = 'AR',
  launcherLogo,
  className = '',
  fill = false
}) {
  const hasPrice = salePrice !== null && salePrice !== undefined
  const hasDiscount = discount !== null && discount !== undefined && discount > 0
  const hasOriginalPrice = originalPrice !== null && originalPrice !== undefined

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
          <h3 className="text-white font-semibold text-xs leading-[1.4] line-clamp-3 @min-[190px]:text-base">
            {productName}
          </h3>
        </div>
      ) : (
        /* Legacy layout used by HeroGameCard. */
        <h3
          className="text-white font-semibold text-xs leading-[1.4] line-clamp-3 mb-3 @min-[190px]:text-base"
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
            <span className="bg-secondary-100 flex items-center h-full text-secondary-700 text-xs font-bold px-2.5 py-0.5 rounded shrink-0">
              -{discount}%
            </span>
          )}

          {/* Prices */}
          <div className="flex flex-col">
            {hasOriginalPrice && (
              <span className="text-white/50 text-xs line-through whitespace-nowrap @min-[190px]:text-sm">
                {formatAriary(originalPrice)}
              </span>
            )}
            {hasPrice ? (
              <span className="text-white font-bold text-sm whitespace-nowrap @min-[190px]:text-sm">
                {formatAriary(salePrice)}&nbsp;{currency}
              </span>
            ) : (
              <span className="text-white/70 text-xs font-semibold whitespace-nowrap">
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
              className="w-5 h-5 object-contain shrink-0"
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default ProductInfoPanel
