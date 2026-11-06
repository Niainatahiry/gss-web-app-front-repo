import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ProductHero from '../../components/product/ProductHero'
import ProductBreadcrumb from '../../components/product/ProductBreadcrumb'
import ProductDescription from '../../components/product/ProductDescription'
import ProductEditionContent from '../../components/product/ProductEditionContent'
import ProductFamilyEditions from '../../components/product/ProductFamilyEditions'
import ProductFamilyDlcs from '../../components/product/ProductFamilyDlcs'
import ProductFamilyBundles from '../../components/product/ProductFamilyBundles'
import { fetchCatalogItem } from '../../services/products'

function ProductPage() {
  const { platformCode, familySlug, itemSlug } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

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
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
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

  const item = data?.item
    ? { ...data.item, sourceProduct: data.sourceProduct ?? null }
    : data

  return (
    <div className="max-w-7xl mx-auto pb-4 px-4 sm:px-6 md:px-8 lg:px-10 xl:px-0">
      <ProductBreadcrumb item={item} family={data?.family} />

      {error ? (
        <p className="py-16 text-center font-body text-white/60">{error}</p>
      ) : (
        <>
          <ProductHero
            item={item}
            editions={item ? [item, ...(data?.otherEditions ?? [])] : []}
            loading={loading}
          >
            <ProductDescription description={item?.description} />
            <ProductEditionContent content={item?.editionContent} />
            <ProductFamilyEditions editions={data?.otherEditions ?? []} />
            <ProductFamilyDlcs dlcs={data?.dlcs ?? []} />
            <ProductFamilyBundles bundles={data?.bundles ?? []} />
          </ProductHero>
        </>
      )}
    </div>
  )
}

export default ProductPage
