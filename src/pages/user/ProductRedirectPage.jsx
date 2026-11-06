import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { fetchCatalogItem } from '../../services/products'

function ProductRedirectPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    fetchCatalogItem(id, { signal: controller.signal })
      .then((data) => {
        if (data.item?.url) {
          navigate(data.item.url, { replace: true })
        } else if (data.url) {
          navigate(data.url, { replace: true })
        } else {
          setError('Cette fiche est introuvable.')
        }
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(requestError.response?.status === 404
            ? 'Cette fiche est introuvable.'
            : 'Impossible de charger cette fiche.')
        }
      })

    return () => controller.abort()
  }, [id, navigate])

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 text-center font-body text-white/60 sm:px-6 md:px-8 lg:px-10 xl:px-0">
      {error ?? 'Redirection vers la fiche…'}
    </div>
  )
}

export default ProductRedirectPage
