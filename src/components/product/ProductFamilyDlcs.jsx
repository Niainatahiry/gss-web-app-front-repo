import { Link } from 'react-router-dom'
import { formatAriary } from '../../utils/formatPrice'
import { handleProductLinkClick } from '../../lib/productLink'

function ProductFamilyDlcs({ dlcs = [], onProductSelect }) {
  if (dlcs.length === 0) return null

  return (
    <section className="mt-10 pb-12">
      <div className="mb-4 sm:mb-5 md:mb-6">
        <h2 className="font-heading text-3xl text-white/80 sm:text-3xl md:text-5xl">
          DLC et contenus additionnels
        </h2>
      </div>
      <div className="divide-y divide-white/10 rounded-card bg-primary-600/30 ring-1 ring-white/10">
        {dlcs.map((dlc) => (
          <Link
            key={dlc.id}
            to={dlc.url}
            onClick={(event) => handleProductLinkClick(event, dlc, onProductSelect)}
            className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-white/5"
          >
            <img
              src={dlc.thumbnailUrl ?? dlc.imageUrl}
              alt=""
              className="h-12 w-12 shrink-0 rounded object-cover ring-1 ring-white/10"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-body text-sm font-semibold text-white/85">{dlc.name}</p>
              <p className="font-body text-xs text-white/35">
                {dlc.contentType}
                {dlc.regionCode ? ` · ${dlc.regionCode}` : ''}
              </p>
            </div>
            <span className="shrink-0 font-body text-sm font-semibold text-secondary-100">
              {dlc.inStock !== false && dlc.price != null ? `${formatAriary(dlc.price)} Ar` : 'Indisponible'}
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default ProductFamilyDlcs
