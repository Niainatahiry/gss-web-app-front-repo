import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Check, RefreshCw, Search } from 'lucide-react'
import {
  getKinguinCountries,
  getKinguinPlatforms,
  getKinguinRegions,
  searchKinguinProducts,
} from '../../services/admin'
import {
  Badge,
  Button,
  EmptyState,
  Field,
  Input,
  Loading,
  Modal,
  PageHeader,
  Pagination,
  Panel,
  Select,
  Table,
  Td,
  Th,
} from '../../components/admin/AdminUI'

const PAGE_SIZE = 50

function formatEur(value) {
  if (value === null || value === undefined) return '—'
  return `${Number(value).toFixed(2)} €`
}

function textOffersOf(product) {
  return (product.offers ?? [])
    .filter((offer) => Number(offer.textQty ?? 0) > 0)
    .sort((a, b) => Number(a.price ?? 0) - Number(b.price ?? 0))
}

export default function KinguinProductSearchPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const environment = searchParams.get('environment') ?? location.state?.environment ?? 'sandbox'
  const isProd = environment === 'prod'

  const [name, setName] = useState('')
  const [platform, setPlatform] = useState('')
  const [regionId, setRegionId] = useState('')
  const [excludeCountry, setExcludeCountry] = useState('')
  const [withText, setWithText] = useState(true)
  const [page, setPage] = useState(1)

  const [platforms, setPlatforms] = useState([])
  const [regions, setRegions] = useState([])
  const [countries, setCountries] = useState([])
  const [filtersError, setFiltersError] = useState(null)

  const [data, setData] = useState({
    items: [],
    page: 1,
    pageSize: PAGE_SIZE,
    totalItems: 0,
    totalPages: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [selectedProduct, setSelectedProduct] = useState(null)
  const [selectedOfferId, setSelectedOfferId] = useState('')
  const [offerError, setOfferError] = useState(null)

  const trimmedName = name.trim()
  const nameTooShort = trimmedName.length > 0 && trimmedName.length < 3

  const selectedOffers = useMemo(
    () => (selectedProduct ? textOffersOf(selectedProduct) : []),
    [selectedProduct],
  )

  const visibleItems = useMemo(() => {
    if (!excludeCountry) return data.items

    const code = excludeCountry.toUpperCase()

    return data.items.filter((product) => {
      const limitations = (product.countryLimitation ?? [])
        .map((value) => String(value).toUpperCase())

      return !limitations.includes(code)
    })
  }, [data.items, excludeCountry])

  const excludedOnPage = data.items.length - visibleItems.length

  const load = useCallback(async () => {
    if (trimmedName.length > 0 && trimmedName.length < 3) {
      return
    }

    setLoading(true)
    setError(null)

    const params = {
      environment,
      page,
      limit: PAGE_SIZE,
      withText: withText ? 'yes' : 'no',
    }
    if (trimmedName.length >= 3) params.name = trimmedName
    if (platform) params.platform = platform
    if (regionId) params.regionId = regionId

    try {
      const result = await searchKinguinProducts(params)
      setData({
        items: result.items ?? [],
        page: result.page ?? page,
        pageSize: result.pageSize ?? PAGE_SIZE,
        totalItems: result.totalItems ?? 0,
        totalPages: result.totalPages ?? 0,
      })
      if (result.error) setError(result.error)
    } catch (loadError) {
      setData({ items: [], page, pageSize: PAGE_SIZE, totalItems: 0, totalPages: 0 })
      setError(
        loadError.response?.data?.message
          ?? loadError.response?.data?.error
          ?? 'Recherche impossible. Vérifie la configuration Kinguin.',
      )
    } finally {
      setLoading(false)
    }
  }, [environment, page, platform, regionId, trimmedName, withText])

  useEffect(() => {
    if (nameTooShort) {
      setLoading(false)
      setData({ items: [], page: 1, pageSize: PAGE_SIZE, totalItems: 0, totalPages: 0 })
      return undefined
    }

    const timer = window.setTimeout(load, trimmedName.length >= 3 ? 400 : 0)

    return () => window.clearTimeout(timer)
  }, [load, nameTooShort, trimmedName.length])

  useEffect(() => {
    let cancelled = false

    async function loadFilters() {
      const [platformsResult, regionsResult, countriesResult] = await Promise.allSettled([
        getKinguinPlatforms(environment),
        getKinguinRegions(environment),
        getKinguinCountries(),
      ])

      if (cancelled) return

      if (platformsResult.status === 'fulfilled') {
        setPlatforms(
          (platformsResult.value.items ?? [])
            .map((item) => (typeof item === 'string' ? item : item?.name))
            .filter(Boolean),
        )
      }

      if (regionsResult.status === 'fulfilled') {
        setRegions(regionsResult.value.items ?? [])
      }

      if (countriesResult.status === 'fulfilled') {
        setCountries(countriesResult.value.items ?? [])
      }

      const failed = [platformsResult, regionsResult, countriesResult]
        .some((result) => result.status === 'rejected')

      setFiltersError(
        failed
          ? 'Certains filtres n’ont pas pu être chargés. Vérifie que le backend est à jour (routes /platforms, /regions, /countries), puis recharge la page.'
          : null,
      )
    }

    loadFilters()

    return () => {
      cancelled = true
    }
  }, [environment])

  function updateName(value) {
    setName(value)
    setPage(1)
  }

  function updatePlatform(value) {
    setPlatform(value)
    setPage(1)
  }

  function updateRegion(value) {
    setRegionId(value)
    setPage(1)
  }

  function updateExcludeCountry(value) {
    setExcludeCountry(value)
    setPage(1)
  }

  function updateWithText(value) {
    setWithText(value)
    setPage(1)
  }

  function chooseProduct(product) {
    const offers = textOffersOf(product)
    if (offers.length === 0) return

    setSelectedProduct(product)
    setSelectedOfferId(offers[0].offerId ?? '')
    setOfferError(null)
  }

  function closeOffers() {
    setSelectedProduct(null)
    setSelectedOfferId('')
    setOfferError(null)
  }

  function confirmSelection() {
    if (!selectedProduct) return

    const offer = selectedOffers.find((candidate) => candidate.offerId === selectedOfferId) ?? null
    if (!offer) {
      setOfferError('Sélectionne une offre avec du stock texte.')
      return
    }

    navigate('/admin/kinguin-orders', {
      state: {
        environment,
        kinguinSelection: {
          productId: selectedProduct.productId,
          name: selectedProduct.name,
          price: offer.price ?? selectedProduct.price ?? null,
          offerId: offer.offerId ?? '',
          offers: selectedOffers,
        },
      },
    })
  }

  const selectedOffer = selectedOffers.find((offer) => offer.offerId === selectedOfferId) ?? null
  const selectedCountryLimitations = selectedProduct?.countryLimitation ?? []
  const excludedCountryLabel = countries.find((country) => country.code === excludeCountry)?.name
    ?? excludeCountry

  return (
    <div>
      <PageHeader
        title="Catalogue Kinguin"
        subtitle="Recherche dans tout le catalogue in-stock, puis choisis le produit et l’offre à acheter."
        actions={
          <>
            <Badge tone={isProd ? 'danger' : 'info'}>{isProd ? 'PROD' : 'SANDBOX'}</Badge>
            <Button variant="secondary" onClick={() => navigate('/admin/kinguin-orders', { state: { environment } })}>
              <ArrowLeft size={16} />
              Retour aux commandes
            </Button>
            <Button variant="secondary" onClick={load} disabled={loading || nameTooShort}>
              <RefreshCw size={16} />
              Rafraîchir
            </Button>
          </>
        }
      />

      <Panel className="mb-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <Field
            label="Recherche par nom"
            hint={nameTooShort ? 'Saisis au moins 3 caractères.' : 'Recherche envoyée directement à Kinguin.'}
          >
            <div className="relative">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                value={name}
                onChange={(event) => updateName(event.target.value)}
                className="pl-9"
                placeholder="ex. Elden Ring…"
              />
            </div>
          </Field>

          <Field label="Plateforme">
            <Select value={platform} onChange={(event) => updatePlatform(event.target.value)}>
              <option value="">Toutes</option>
              {platforms.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </Select>
          </Field>

          <Field label="Région">
            <Select value={regionId} onChange={(event) => updateRegion(event.target.value)}>
              <option value="">Toutes</option>
              {regions.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </Select>
          </Field>

          <Field label="Pays à exclure" hint="Masque les produits qui excluent ce pays.">
            <Select value={excludeCountry} onChange={(event) => updateExcludeCountry(event.target.value)}>
              <option value="">Aucun</option>
              {countries.map((country) => (
                <option key={country.code} value={country.code}>{country.name} ({country.code})</option>
              ))}
            </Select>
          </Field>

          <Field label="Stock">
            <label className="flex h-9 cursor-pointer items-center gap-2 font-body text-sm text-slate-700">
              <input
                type="checkbox"
                checked={withText}
                onChange={(event) => updateWithText(event.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              Clés texte uniquement
            </label>
          </Field>
        </div>

        <p className="mt-3 font-body text-xs text-slate-500">
          {data.totalItems > 0
            ? `${data.totalItems.toLocaleString('fr-FR')} produit(s) trouvé(s) dans l’environnement ${environment}.`
            : 'Aucun produit chargé pour le moment.'}
        </p>

        {excludeCountry && (
          <p className="mt-2 rounded-control bg-slate-50 px-3 py-2 font-body text-xs text-slate-600">
            Exclusion de pays appliquée à la page affichée : {excludedOnPage} produit(s) masqué(s).
            L’API Kinguin ne permet pas ce filtre côté serveur.
          </p>
        )}
      </Panel>

      {filtersError && (
        <Panel className="mb-4 border border-amber-200 bg-amber-50">
          <p className="font-body text-sm text-amber-800">{filtersError}</p>
        </Panel>
      )}

      {error && (
        <Panel className="mb-4 border border-red-200 bg-red-50">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-body text-sm text-red-700">{error}</p>
            <Button variant="secondary" onClick={load} disabled={loading || nameTooShort}>Réessayer</Button>
          </div>
        </Panel>
      )}

      {loading ? (
        <Loading label="Recherche des produits Kinguin…" />
      ) : data.items.length === 0 ? (
        <EmptyState
          title="Aucun produit"
          description={
            nameTooShort
              ? 'Saisis au moins 3 caractères pour lancer la recherche.'
              : 'Aucun produit ne correspond à ces filtres dans cet environnement.'
          }
        />
      ) : (
        <>
          {visibleItems.length === 0 ? (
            <EmptyState
              title="Tous les produits de cette page sont exclus"
              description={`Les ${data.items.length} produits de cette page excluent ${excludedCountryLabel}. Change de page ou affine la recherche.`}
            />
          ) : (
          <Panel className="p-0">
            <Table>
              <thead className="bg-slate-50">
                <tr>
                  <Th>Produit</Th>
                  <Th>Plateforme</Th>
                  <Th>Région</Th>
                  <Th>Pays exclus</Th>
                  <Th>Prix</Th>
                  <Th>Clés texte</Th>
                  <Th>Offres</Th>
                  <Th />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {visibleItems.map((product) => {
                  const offers = textOffersOf(product)
                  const limitations = product.countryLimitation ?? []
                  return (
                    <tr key={product.productId} className="hover:bg-slate-50">
                      <Td>
                        <div className="max-w-xl">
                          <p className="truncate font-semibold text-slate-900">{product.name}</p>
                          <p className="font-mono text-[11px] text-slate-500">{product.productId}</p>
                        </div>
                      </Td>
                      <Td>{product.platform ?? '—'}</Td>
                      <Td>{product.regionalLimitations ?? product.regionId ?? '—'}</Td>
                      <Td>
                        {limitations.length > 0 ? (
                          <span title={limitations.join(', ')}>
                            {limitations.length} pays
                          </span>
                        ) : 'Aucun'}
                      </Td>
                      <Td>{formatEur(product.price)}</Td>
                      <Td>{product.textQty ?? 0}</Td>
                      <Td>{product.offersCount ?? offers.length}</Td>
                      <Td>
                        <div className="flex justify-end">
                          <Button
                            variant="outline"
                            onClick={() => chooseProduct(product)}
                            disabled={offers.length === 0}
                          >
                            Choisir
                          </Button>
                        </div>
                      </Td>
                    </tr>
                  )
                })}
              </tbody>
            </Table>
          </Panel>
          )}

          <Pagination
            page={data.page ?? page}
            pageSize={data.pageSize ?? PAGE_SIZE}
            totalItems={data.totalItems ?? 0}
            onPageChange={setPage}
          />
        </>
      )}

      <Modal
        open={selectedProduct !== null}
        title={selectedProduct?.name ? `Offres · ${selectedProduct.name}` : 'Choisir une offre'}
        onClose={closeOffers}
        footer={
          <>
            <Button variant="ghost" onClick={closeOffers}>Annuler</Button>
            <Button onClick={confirmSelection} disabled={!selectedOffer}>
              <Check size={16} />
              Utiliser ce produit
            </Button>
          </>
        }
      >
        {selectedProduct && (
          <div className="space-y-4 font-body text-sm">
            <p className="font-mono text-xs text-slate-500">{selectedProduct.productId}</p>

            {selectedCountryLimitations.length > 0 && (
              <p className="rounded-control bg-amber-50 px-3 py-2 text-amber-800">
                <strong>Pays exclus ({selectedCountryLimitations.length}) :</strong>{' '}
                <span className="font-mono text-xs">
                  {selectedCountryLimitations.slice(0, 20).join(', ')}
                  {selectedCountryLimitations.length > 20 ? '…' : ''}
                </span>
              </p>
            )}

            <div className="overflow-hidden rounded-control ring-1 ring-slate-200">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <Th>Offre</Th>
                    <Th>Prix</Th>
                    <Th>Clés texte</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {selectedOffers.map((offer) => (
                    <tr
                      key={offer.offerId}
                      className={`cursor-pointer ${offer.offerId === selectedOfferId ? 'bg-blue-50' : 'hover:bg-slate-50'}`}
                      onClick={() => setSelectedOfferId(offer.offerId)}
                    >
                      <Td>
                        <span className="font-mono text-[11px] text-slate-600">{offer.offerId}</span>
                      </Td>
                      <Td>{formatEur(offer.price)}</Td>
                      <Td>{offer.textQty ?? 0}</Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {offerError && (
              <p className="rounded-control bg-red-50 px-3 py-2 text-red-700">{offerError}</p>
            )}

            <p className="text-xs text-slate-500">
              Le prix et le stock seront revérifiés au moment de la confirmation de l’achat.
            </p>
          </div>
        )}
      </Modal>
    </div>
  )
}
