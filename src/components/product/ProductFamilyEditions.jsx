import { Link } from 'react-router-dom'
import ProductCard from '../ui/ProductCard'
import { handleProductLinkClick } from '../../lib/productLink'

function ProductFamilyEditions({ editions = [], onEditionSelect }) {
  if (editions.length === 0) return null

  return (
    <section className="mt-10 pb-12">
      <div className="mb-4 sm:mb-5 md:mb-6">
        <h2 className="font-heading text-3xl text-white/80 sm:text-3xl md:text-5xl">
          Autres éditions
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {editions.map((edition) => (
          <Link
            key={edition.id}
            to={edition.url}
            aria-label={edition.name}
            onClick={(event) => handleProductLinkClick(event, edition, onEditionSelect)}
          >
            <ProductCard
              infoSize="lg"
              useImageUrl
              imageUrl={edition.imageUrl}
              thumbnailUrl={edition.thumbnailUrl}
              coverPortraitUrl={edition.coverPortraitUrl}
              coverSquareUrl={edition.coverSquareUrl}
              productName={edition.name}
              discount={edition.discount}
              originalPrice={edition.originalPrice}
              salePrice={edition.price}
              currency={edition.currency}
              launcherLogo={edition.platform?.logoUrl}
            />
          </Link>
        ))}
      </div>
    </section>
  )
}

export default ProductFamilyEditions
