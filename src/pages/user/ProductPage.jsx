import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ProductMediaGallery from '../../components/product/ProductMediaGallery'
import ProductInformation from '../../components/product/ProductInformation'
import ProductBreadcrumb from '../../components/product/ProductBreadcrumb'
import ProductDescription from '../../components/product/ProductDescription'
import ProductEditionContent from '../../components/product/ProductEditionContent'
import ProductFamilyEditions from '../../components/product/ProductFamilyEditions'
import ProductFamilyDlcs from '../../components/product/ProductFamilyDlcs'
import ProductFamilyBundles from '../../components/product/ProductFamilyBundles'
import ProductComments from '../../components/product/ProductComments'
import { fetchCatalogItem } from '../../services/products'
import { scrollToTop } from '../../utils/scrollToTop'

function ProductPage() {
  const { platformCode, familySlug, itemSlug } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  // Édition choisie dans le select : affichée immédiatement (optimistic) en
  // attendant la réponse du serveur, puis remplacée par les données canoniques.
  const [optimisticItem, setOptimisticItem] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    fetchCatalogItem(itemSlug, { signal: controller.signal })
      .then((response) => {
        if (controller.signal.aborted) return

        const item = response.item ?? response
        if (
          item.url
          && (String(item.familySlug ?? '') !== String(familySlug)
            || String(item.platformCode ?? '').toLowerCase() !== String(platformCode).toLowerCase())
        ) {
          navigate(item.url, { replace: true })
          return
        }

        setData(response)
        setOptimisticItem(null)
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setOptimisticItem(null)
          setError(requestError.response?.status === 404
            ? 'Cette fiche est introuvable.'
            : 'Impossible de charger cette fiche.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [familySlug, itemSlug, navigate, platformCode])

  const item = optimisticItem ?? (data?.item
    ? { ...data.item, sourceProduct: data.sourceProduct ?? null }
    : data)

  // Bascule optimiste partagée par le select d'édition et toutes les cartes
  // produit de la fiche (autres éditions, DLC, bundles) : le hero affiche
  // immédiatement la nouvelle fiche, les images repassent en skeleton tant que
  // leurs nouveaux visuels chargent, et la page remonte en haut.
  const handleProductSelect = (nextProduct) => {
    if (!nextProduct?.url || String(nextProduct.id) === String(item?.id)) return

    // Le sourceProduct de la fiche courante est conservé (même famille, mêmes
    // studios) pour éviter un flash « — » sur Développeurs/Éditeurs.
    setOptimisticItem({ sourceProduct: item?.sourceProduct ?? null, ...nextProduct })
    navigate(nextProduct.url)
    scrollToTop()
  }

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-10 xl:px-0">
        <ProductBreadcrumb item={item} family={data?.family} />

        {error ? (
          <p className="py-16 text-center font-body text-white/60">{error}</p>
        ) : (
          // 12 colonnes : galerie + description à gauche (9), fiche d'achat
          // sticky à droite (3). L'aside ne couvre que les lignes 2 et 3 pour
          // que le sticky s'arrête à la fin de la description.
          <div className="grid grid-cols-1 gap-x-8 lg:grid-cols-12 lg:gap-y-0">
            <h1
              title={item?.name}
              className="mb-10 line-clamp-2 text-balance break-words font-display text-xl font-bold leading-tight text-white md:text-2xl lg:col-span-9 lg:col-start-1 lg:row-start-1 lg:mb-3 lg:max-w-2xl"
            >
              {item?.name}
            </h1>

            <div className="min-w-0 lg:col-span-9 lg:col-start-1 lg:row-start-2">
              <ProductMediaGallery
                screenshots={item?.screenshots}
                productName={item?.name}
                loading={loading}
              />
            </div>

            <aside className="mt-10 lg:col-span-3 lg:col-start-10 lg:row-start-2 lg:row-end-4 lg:mt-0">
              <div className="lg:sticky lg:top-40">
                <ProductInformation
                  item={item}
                  editions={data?.editions ?? []}
                  onEditionChange={handleProductSelect}
                />
              </div>
            </aside>

            <div className="min-w-0 lg:col-span-9 lg:col-start-1 lg:row-start-3 lg:pt-12">
              <ProductDescription description={item?.description} />
            </div>

            {/* Same 48px as the description's bottom `pb-12` (that padding is
                dropped on `lg` so the sticky aside stops at the description's
                visible end). Combined with the section's `mt-10`, the gap above
                the first block matches "Autres éditions" and every other
                section. */}
            <div className="min-w-0 lg:col-span-9 lg:col-start-1 lg:row-start-4 lg:pt-12">
              <ProductEditionContent content={item?.editionContent} />
              <ProductFamilyEditions
                editions={(data?.otherEditions ?? []).filter(
                  (edition) => String(edition.id) !== String(item?.id)
                )}
                onEditionSelect={handleProductSelect}
              />
              <ProductFamilyDlcs
                dlcs={data?.dlcs ?? []}
                onProductSelect={handleProductSelect}
              />
              <ProductFamilyBundles
                bundles={data?.bundles ?? []}
                onProductSelect={handleProductSelect}
              />
            </div>
          </div>
        )}
      </div>

      {!error ? <ProductComments /> : null}
    </>
  )
}

export default ProductPage
