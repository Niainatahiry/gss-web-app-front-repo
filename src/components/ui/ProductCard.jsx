import ProductInfoPanel from './ProductInfoPanel'
import Card from './Card'
import ImageWithSkeleton from './ImageWithSkeleton'

function ProductCard({
  imageUrl,
  thumbnailUrl,
  coverPortraitUrl,
  coverSquareUrl,
  productName,
  discount,
  originalPrice,
  salePrice,
  currency,
  launcherLogo,
  inStock = true,
  infoSize = 'default',
  useImageUrl = false
}) {
  // Par défaut on privilégie le cover éditorial (portrait puis carré), avec
  // repli sur le visuel fournisseur. Les cartes de la fiche produit passent
  // useImageUrl pour afficher directement l'imageUrl.
  const imageSrc = useImageUrl
    ? imageUrl || coverPortraitUrl || coverSquareUrl || thumbnailUrl
    : coverPortraitUrl || coverSquareUrl || thumbnailUrl || imageUrl

  return (
    <Card
      interactive
      radius="sm"
      className="@container relative w-full aspect-[8/13] overflow-hidden group"
    >
      {/* Zone image — 60% de la hauteur, en haut. Les visuels Kinguin sont
          en paysage (1024x896), donc on ne les force plus à remplir tout le
          portrait : le panneau prix occupe le bas. Le cover éditorial n'est
          prioritaire que par défaut ; avec useImageUrl, c'est l'imageUrl qui
          est affichée en premier. */}
      <div className="absolute inset-x-0 top-0 h-[54%] overflow-hidden">
        <ImageWithSkeleton
          src={imageSrc}
          alt={productName}
          containerClassName="h-full w-full"
        />

        {/* Hover brighten — an opacity overlay keeps the effect composited
            instead of animating a filter on the full-size image. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-white/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:transition-none"
        />

        {/* Glass shine — sweeps across the artwork on hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 translate-x-[-250%] bg-linear-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[250%] motion-reduce:transition-none"
        />

        {/* Fondu vers le bas pour raccorder l'image au reste de la carte */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-linear-to-t from-primary-700/70 to-transparent" />
      </div>

      {/* Description Panel — hauteur fixe de 46% de la carte : le titre est
          ancré en haut, la ligne prix reste en bas. La carte est plus haute
          (8/13) pour que trois lignes de titre + le filet du prix tiennent
          même sur les cartes étroites. */}
      <div className="absolute inset-x-0 bottom-0 h-[46%]">
        <ProductInfoPanel
          fill
          productName={productName}
          discount={discount}
          originalPrice={originalPrice}
          salePrice={salePrice}
          currency={currency}
          launcherLogo={launcherLogo}
          inStock={inStock}
          size={infoSize}
        />
      </div>
    </Card>
  )
}

export default ProductCard
