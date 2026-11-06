import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { fetchCatalogFamily } from '../../services/products'

function FamilyRedirectPage() {
  const { platformCode, familySlug } = useParams()
  const navigate = useNavigate()
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    fetchCatalogFamily(platformCode, familySlug, { signal: controller.signal })
      .then((data) => {
        if (data.redirectUrl) {
          navigate(data.redirectUrl, { replace: true })
        } else {
          setError('Cette famille ne contient aucune fiche publiée.')
        }
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(requestError.response?.status === 404
            ? 'Cette famille est introuvable.'
            : 'Impossible de charger cette famille.')
        }
      })

    return () => controller.abort()
  }, [familySlug, navigate, platformCode])

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 text-center font-body text-white/60 sm:px-6 md:px-8 lg:px-10 xl:px-0">
      {error ?? 'Redirection vers la fiche principale…'}
    </div>
  )
}

export default FamilyRedirectPage
