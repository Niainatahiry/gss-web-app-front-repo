import { Link } from 'react-router-dom'
import ProductCard from '../ui/ProductCard'

function ProductFamilyEditions({ editions = [] }) {
  if (editions.length === 0) return null

  return (
    <section className="mt-10">
      <div className="mb-4 sm:mb-5 md:mb-6">
        <h2 className="font-heading text-3xl text-white/80 sm:text-3xl md:text-5xl">
          Autres éditions
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
        {editions.map((edition) => (
          <Link key={edition.id} to={edition.url} aria-label={edition.name}>
            <ProductCard
              imageUrl={edition.imageUrl}
              thumbnailUrl={edition.thumbnailUrl}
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
