import ProductMediaGallery from './ProductMediaGallery'
import ProductInformation from './ProductInformation'

function ProductHero({ item, editions = [], loading = false, children }) {
  return (
    // La bannière promotionnelle reviendra quand le lien entre un produit et
    // une promotion spéciale sera exposé par l'API.
    //
    // Grille de la page : la galerie occupe les 9 colonnes de gauche, la fiche
    // d'achat les 3 colonnes de droite. Le contenu secondaire (description,
    // éditions, DLC, bundles) est placé sous la galerie, dans la même colonne
    // de 9 — la colonne de droite reste libre pour un futur contenu.
    <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <ProductMediaGallery
        screenshots={item?.screenshots}
        productName={item?.name}
        loading={loading}
      />
      <ProductInformation item={item} editions={editions} />

      {children ? (
        <div className="min-w-0 lg:col-span-9">{children}</div>
      ) : null}
    </section>
  )
}

export default ProductHero
