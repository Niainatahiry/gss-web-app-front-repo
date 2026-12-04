import { Link } from 'react-router-dom'
import { ShoppingCartPlus, Heart, Star } from 'lucide-react'
import Button from '../ui/Button'
import IconButton from '../ui/IconButton'
import Select from '../ui/Select'
import ImageWithSkeleton from '../ui/ImageWithSkeleton'
import ProductMetaBar from './ProductMetaBar'
import { formatAriary } from '../../utils/formatPrice'
import { scrollToTop } from '../../utils/scrollToTop'

function formatEditionName(value) {
  if (!value) return null
  if (value === 'GOTY') return value

  const lower = value.toLowerCase()
  return lower.charAt(0).toUpperCase() + lower.slice(1)
}

function editionLabel(edition) {
  const name =
    formatEditionName(edition?.editionName) ??
    formatEditionName(edition?.edition)

  if (name) return `${name} Edition`

  return edition?.contentType ?? 'Édition'
}

function formatReleaseDate(value) {
  if (!value) return null

  const date = new Date(`${value}T00:00:00`)

  if (Number.isNaN(date.getTime())) return value

  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

function joinList(value) {
  return Array.isArray(value) ? value.join(', ') : ''
}

function ProductInformation({ item, editions = [], onEditionChange }) {
  // Temporary static data for the fields not wired to the API yet.
  const fallback = {
    rating: 4,
    reviewCount: 15,

    releaseDate: '19 mai 2026',
    developers: 'Playground Games',
    publishers: 'Xbox Games Studio',
    genres: 'Course automobile, Simulation, Sport',

    platform: 'Steam',
    platformLogo: null,
    deliveryType: 'KEY',
  }

  // Name, price, discount and metadata now come from GET /api/catalog/{id}.
  const currency = item?.currency ?? 'MGA'
  const sourceProduct = item?.sourceProduct
  const inStock = item?.inStock !== false
  const product = {
    ...fallback,
    releaseDate: item
      ? formatReleaseDate(item.releaseDate) ?? '—'
      : fallback.releaseDate,
    developers: item
      ? joinList(sourceProduct?.developers) || '—'
      : fallback.developers,
    publishers: item
      ? joinList(sourceProduct?.publishers) || '—'
      : fallback.publishers,
    genres: item ? joinList(item.genres) || '—' : fallback.genres,

    platform: item
      ? item.platform?.label ?? item.platformCode ?? '—'
      : fallback.platform,
    platformLogo: item ? item.platform?.logoUrl ?? null : fallback.platformLogo,
    deliveryType: item?.deliveryType ?? fallback.deliveryType,

    originalPrice:
      item?.originalPrice != null
        ? `${formatAriary(item.originalPrice)} ${currency}`
        : null,
    price:
      inStock && item?.price != null ? `${formatAriary(item.price)} ${currency}` : null,
    discount:
      inStock && item?.discount != null && item.discount > 0
        ? `-${item.discount}%`
        : null,
  }

  // Purchasing requires both stock and a price: the price slot renders
  // "Indisponible" whenever `product.price` is null, so the controls follow
  // the same availability instead of defaulting to enabled while loading.
  const canPurchase = inStock && product.price != null

  const editionOptions = editions.map((edition) => ({
    id: String(edition.id),
    label: editionLabel(edition),
  }))
  const selectedEditionId = item?.id != null ? String(item.id) : undefined
  // Pendant une bascule optimiste vers un DLC ou un bundle, l'id courant n'est
  // pas encore dans la liste des éditions : le nom de la fiche sert de
  // placeholder au lieu de laisser un select vide.
  const editionPlaceholder = item?.name ?? 'Sélectionner…'
  // Paysage éditorial nullable : quand il est absent, rien n'est rendu.
  const coverLandscapeUrl = item?.coverLandscapeUrl || null

  const handleEditionChange = (nextId) => {
    const nextEdition = editions.find((edition) => String(edition.id) === nextId)

    if (nextEdition?.url) onEditionChange?.(nextEdition)
  }

  return (
    <div className="flex flex-col">

      {/* =========================
          LANDSCAPE COVER
      ========================== */}
      {coverLandscapeUrl ? (
        <ImageWithSkeleton
          src={coverLandscapeUrl}
          alt=""
          loading="eager"
          fetchPriority="high"
          containerClassName="mb-4 aspect-video w-full rounded-lg"
        />
      ) : null}

      {/* =========================
          PLATFORM / TYPE / STOCK
      ========================== */}
      <ProductMetaBar
        platform={product.platform}
        platformLogo={product.platformLogo}
        deliveryType={product.deliveryType}
      />

      {editionOptions.length > 0 && (
        <div className="mt-3">
          <Select
            aria-label="Choisir une édition"
            value={selectedEditionId}
            onValueChange={handleEditionChange}
            options={editionOptions}
            placeholder={editionPlaceholder}
            size="md"
            variant="outline"
            className="w-full"
          />
        </div>
      )}

      {item?.contentType !== 'GAME' && item?.familyUrl && (
        <Link
          to={item.familyUrl}
          onClick={scrollToTop}
          className="mt-3 inline-block font-body text-sm text-secondary-100 hover:underline"
        >
          Voir le jeu de base
        </Link>
      )}


      {/* =========================
          RATING
      ========================== */}
      <div className="flex items-center gap-3 mt-4">

        <div className="flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              size={17}
              className={
                star <= product.rating
                  ? 'fill-secondary text-secondary'
                  : 'text-white/20'
              }
            />
          ))}
        </div>

        <span className="text-xs text-white/50 font-body">
          ({product.reviewCount} évaluations)
        </span>

      </div>


      {/* =========================
          PRODUCT METADATA
      ========================== */}
      <div className="
        mt-7
        pt-6
      ">

        <div className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-3">

          <span className="text-sm text-white/40">
            Date de sortie
          </span>

          <span className="text-sm text-white text-right">
            {product.releaseDate}
          </span>


          <span className="text-sm text-white/40">
            Développeurs
          </span>

          <span className="text-sm text-white text-right">
            {product.developers}
          </span>


          <span className="text-sm text-white/40">
            Éditeurs
          </span>

          <span className="text-sm text-white text-right">
            {product.publishers}
          </span>


          <span className="text-sm text-white/40">
            Genres
          </span>

          <span className="text-sm text-white text-right">
            {product.genres}
          </span>

        </div>

      </div>


      {/* =========================
          PRICING
      ========================== */}
      <div className="flex items-end gap-4 mt-8 justify-between">

        {/* Discount — same scale as the home-hero badge (Hero.jsx). The badge
            is information, not an action, so it must stay well below the
            primary CTA's height instead of tying it. */}
        {product.discount && (
          <span className="
            shrink-0
            px-2.5
            py-1
            rounded-sm
            bg-secondary
            text-secondary-700
            text-sm
            font-bold
          ">
            {product.discount}
          </span>
        )}


        {/* Prices */}
        <div className="flex flex-col ml-auto">

          {product.originalPrice && (
            <span className="
              text-sm
              text-white/40
              line-through
            ">
              {product.originalPrice}
            </span>
          )}

          <span className="
            text-3xl
            font-bold
            text-white
            leading-none
            mt-1
          ">
            {product.price ?? 'Indisponible'}
          </span>

        </div>

      </div>


      {/* =========================
          BUY / CART
      ========================== */}
      {!inStock && (
        <p className="mt-3 rounded-control border border-red-400/30 bg-red-500/10 px-3 py-2 font-body text-sm text-red-200">
          Rupture de stock — ce produit n’est pas disponible pour le moment.
        </p>
      )}

      <div className="flex gap-2 mt-3">

        {/* Buy */}
        <Button variant="primary" size="lg" className="flex-1" disabled={!canPurchase}>
          {inStock ? 'Acheter' : 'Rupture de stock'}
        </Button>


        {/* Add to cart — bordered secondary, so the yellow primary keeps the
            only filled action on the page. */}
        <IconButton
          variant="outline"
          aria-label="Ajouter au panier"
          className="h-13 w-13 shrink-0"
          disabled={!canPurchase}
        >
          <ShoppingCartPlus size={19} />
        </IconButton>

      </div>


      {/* =========================
          WISHLIST
      ========================== */}
      <Button variant="outline" size="lg" className="mt-3 w-full">
        <Heart size={18} />

        Wishlist
      </Button>

    </div>
  )
}

export default ProductInformation