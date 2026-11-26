import { Link } from 'react-router-dom'
import { formatAriary } from '../../utils/formatPrice'
import { handleProductLinkClick } from '../../lib/productLink'

function ProductFamilyBundles({ bundles = [], onProductSelect }) {
  if (bundles.length === 0) return null

  return (
    <section className="mt-10 pb-12">
      <div className="mb-4 sm:mb-5 md:mb-6">
        <h2 className="font-heading text-3xl text-white/80 sm:text-3xl md:text-5xl">
          Bundles
        </h2>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {bundles.map((bundle) => (
          <Link
            key={bundle.id}
            to={bundle.url}
            onClick={(event) => handleProductLinkClick(event, bundle, onProductSelect)}
            className="group flex gap-3 rounded-card bg-primary-600/40 p-3 ring-1 ring-white/10 transition-colors hover:bg-primary-600/60"
          >
            <img
              src={bundle.thumbnailUrl ?? bundle.imageUrl}
              alt=""
              className="h-20 w-20 shrink-0 rounded object-cover ring-1 ring-white/10"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-body text-sm font-semibold text-white/85">{bundle.name}</p>
              <p className="mt-1 font-body text-xs text-white/40">Bundle</p>
              <p className="mt-2 font-body text-sm font-semibold text-secondary-100">
                {bundle.inStock !== false && bundle.price != null ? `${formatAriary(bundle.price)} Ar` : 'Indisponible'}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default ProductFamilyBundles
