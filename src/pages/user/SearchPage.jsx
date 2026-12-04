import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { SearchX } from 'lucide-react'
import ProductCard from '../../components/ui/ProductCard'
import ProductCardSkeleton from '../../components/ui/ProductCardSkeleton'
import Button from '../../components/ui/Button'
import SearchBar from '../../components/ui/SearchBar'
import Pagination from '../../components/ui/Pagination'
import SearchFilters from '../../components/search/SearchFilters'
import SearchFiltersDrawer from '../../components/search/SearchFiltersDrawer'
import SearchToolbar from '../../components/search/SearchToolbar'
import { SORT_OPTIONS } from '../../components/search/searchConfig'
import { fetchProductFacets, searchProducts } from '../../services/products'

const PAGE_SIZE = 30
const DEFAULT_SORT = 'createdAt:desc'
const EMPTY_FACETS = { platforms: [], genres: [], price: { min: 0, max: 0 } }

/** Grid shared by the real cards and the placeholders: no layout shift. */
const PRODUCT_GRID =
  'grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5'

/** Cap on the placeholder grid: fills the viewport without flooding the page. */
const SKELETON_MAX = 10

/** Trailing placeholders collapse one by one once the data has arrived. */
const SKELETON_SHRINK_MS = 30

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function parseSort(value) {
  const [field, direction] = (value || DEFAULT_SORT).split(':')
  const candidate = `${field}:${direction}`

  return SORT_OPTIONS.some((option) => option.id === candidate) ? candidate : DEFAULT_SORT
}

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const paramsKey = searchParams.toString()

  const q = searchParams.get('q')?.trim() ?? ''
  const platforms = searchParams.getAll('platform')
  const sort = parseSort(searchParams.get('sort'))
  const page = Math.max(1, Number(searchParams.get('page')) || 1)

  const [request, setRequest] = useState({
    key: null,
    products: [],
    totalItems: 0,
    error: false,
  })
  const [facets, setFacets] = useState(EMPTY_FACETS)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [retryToken, setRetryToken] = useState(0)
  // Placeholders left over from the loading grid, removed one by one so the
  // grid visibly shrinks down to the actual number of results.
  const [leftoverSkeletons, setLeftoverSkeletons] = useState(0)
  const skeletonCountRef = useRef(0)

  const { products, totalItems, error } = request
  // The request key is only updated once the response arrives, so a changed
  // URL immediately reads as "loading" without a synchronous setState.
  const loading = request.key !== paramsKey
  // At most ten placeholders: the previous page when refetching (stable
  // height), a full skeleton grid on the first load.
  const skeletonCount = Math.min(
    products.length > 0 ? products.length : SKELETON_MAX,
    SKELETON_MAX
  )

  // Keep the last displayed placeholder count for the response handler.
  useEffect(() => {
    skeletonCountRef.current = skeletonCount
  }, [skeletonCount])

  // Collapse the leftover placeholders one by one after a response.
  useEffect(() => {
    if (leftoverSkeletons <= 0) return undefined

    const timer = window.setTimeout(() => {
      setLeftoverSkeletons((current) => Math.max(0, current - 1))
    }, SKELETON_SHRINK_MS)

    return () => window.clearTimeout(timer)
  }, [leftoverSkeletons])

  // Fetch the product page. The URL is the single source of truth, so the
  // effect listens to the whole query string (filters, sort and page).
  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams(paramsKey)

    // A new request replaces the collapsed grid with fresh placeholders.
    setLeftoverSkeletons(0)

    searchProducts({
      q: params.get('q')?.trim() ?? '',
      platforms: params.getAll('platform'),
      page: Math.max(1, Number(params.get('page')) || 1),
      sort: parseSort(params.get('sort')),
      signal: controller.signal,
    })
      .then((result) => {
        if (controller.signal.aborted) return

        setRequest({
          key: paramsKey,
          products: result.products,
          totalItems: result.totalItems,
          error: false,
        })

        // The grid keeps its footprint at first (real cards + trailing
        // placeholders), then the surplus placeholders disappear cell by cell.
        if (result.products.length > 0) {
          const leftovers = Math.max(
            0,
            skeletonCountRef.current - result.products.length
          )

          setLeftoverSkeletons(prefersReducedMotion() ? 0 : leftovers)
        }
      })
      .catch((fetchError) => {
        if (controller.signal.aborted) return

        console.error(fetchError)
        setRequest({ key: paramsKey, products: [], totalItems: 0, error: true })
      })

    return () => controller.abort()
  }, [paramsKey, retryToken])

  // Facets only depend on the catalogue, not on the current filters.
  useEffect(() => {
    const controller = new AbortController()

    fetchProductFacets({ signal: controller.signal })
      .then((result) => setFacets(result))
      .catch((fetchError) => {
        if (!controller.signal.aborted) console.error(fetchError)
      })

    return () => controller.abort()
  }, [])

  const updateParams = useCallback(
    (mutate, { resetPage = true } = {}) => {
      const next = new URLSearchParams(searchParams)
      mutate(next)
      if (resetPage) next.delete('page')
      setSearchParams(next)
    },
    [searchParams, setSearchParams]
  )

  // Refine the keyword without touching the selected facets or the sort order.
  const submitSearch = (event) => {
    event.preventDefault()

    const next = new FormData(event.currentTarget).get('q')?.toString().trim() ?? ''

    updateParams((params) => {
      if (next) {
        params.set('q', next)
      } else {
        params.delete('q')
      }
    })
  }

  const clearQuery = () => {
    updateParams((params) => params.delete('q'))
  }

  const togglePlatform = (platform) => {
    updateParams((params) => {
      const selected = params.getAll('platform')
      const next = selected.includes(platform)
        ? selected.filter((value) => value !== platform)
        : [...selected, platform]

      params.delete('platform')
      next.forEach((value) => params.append('platform', value))
    })
  }

  const changeSort = (value) => {
    updateParams((params) => params.set('sort', parseSort(value)))
  }

  const changePage = (value) => {
    const next = Math.max(1, value)

    updateParams(
      (params) => {
        if (next === 1) {
          params.delete('page')
        } else {
          params.set('page', String(next))
        }
      },
      { resetPage: false }
    )
  }

  const resetFilters = () => {
    updateParams((params) => {
      params.delete('platform')
    })
  }

  // "Tout effacer" next to the filter chips: clears every chip (keyword and
  // facets) but keeps the chosen sort order — sorting is not a chip.
  const clearAllFilters = () => {
    updateParams((params) => {
      params.delete('q')
      params.delete('platform')
    })
  }

  const resetAll = () => {
    updateParams(
      (params) => {
        params.delete('q')
        params.delete('platform')
        params.delete('page')
        params.set('sort', DEFAULT_SORT)
      },
      { resetPage: false }
    )
  }

  const removeFilter = (filter) => {
    if (filter.key === 'query') {
      clearQuery()
      return
    }

    if (filter.key === 'platform') {
      togglePlatform(filter.value)
      return
    }

  }

  const retry = () => {
    setRequest((previous) => ({ ...previous, key: null, error: false }))
    setRetryToken((value) => value + 1)
  }

  const closeFilters = () => setFiltersOpen(false)

  const platformLabel = (platformCode) =>
    facets.platforms.find((platform) => String(platform.value) === String(platformCode))?.label ??
    platformCode

  const activeFilters = [
    ...(q ? [{ key: 'query', label: `« ${q} »` }] : []),
    ...platforms.map((platform) => ({
      key: 'platform',
      value: platform,
      label: platformLabel(platform),
    })),
  ]

  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE))

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8 lg:px-10 xl:px-0">
      <nav
        aria-label="Fil d'Ariane"
        className="mb-3 flex items-center gap-2 font-body text-xs text-white/40"
      >
        <Link to="/" className="transition-colors hover:text-white">
          Accueil
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-white/70">Recherche</span>
      </nav>

      <header className="mb-6 md:mb-8">
        <h1 className="font-heading text-3xl sm:text-3xl md:text-5xl text-white/80">
          {q ? 'Résultats de recherche' : 'Tous les produits'}
        </h1>
        <p aria-live="polite" className="mt-1 font-body text-sm text-white/50">
          {q ? (
            <>
              Pour « <span className="text-white/80">{q}</span> » ·{' '}
            </>
          ) : null}
          {error
            ? 'Produits indisponibles'
            : loading
              ? 'Chargement…'
              : `${totalItems} produit${totalItems > 1 ? 's' : ''}`}
        </p>
      </header>

      <SearchFiltersDrawer open={filtersOpen} onClose={closeFilters}>
        <SearchFilters
          facets={facets}
          selectedPlatforms={platforms}
          onTogglePlatform={togglePlatform}
          onReset={resetFilters}
          onClose={closeFilters}
          className="rounded-none p-0"
        />
      </SearchFiltersDrawer>

      <div className="mb-4 lg:hidden">
        <SearchBar
          key={q}
          defaultValue={q}
          size="md"
          tone="surface"
          onSubmit={submitSearch}
        />
      </div>

      <SearchToolbar
        count={totalItems}
        loading={loading}
        error={error}
        sort={sort}
        onSortChange={changeSort}
        activeFilters={activeFilters}
        onRemoveFilter={removeFilter}
        onReset={clearAllFilters}
        onToggleFilters={() => setFiltersOpen((open) => !open)}
        filtersOpen={filtersOpen}
      />

      <div aria-busy={loading && !error}>
        {loading ? (
          <>
            <div className={PRODUCT_GRID} aria-hidden="true">
              {Array.from({ length: skeletonCount }).map((_, index) => (
                <ProductCardSkeleton key={index} />
              ))}
            </div>
            <p role="status" className="sr-only">
              Chargement des produits…
            </p>
          </>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-6 py-20 text-center">
            <div className="max-w-md">
              <p className="font-body text-2xl font-semibold text-white/90">
                Impossible de charger les produits
              </p>
              <p className="mt-2 font-body text-base text-white/50">
                Vérifie que l’API est accessible, puis réessaie.
              </p>
            </div>

            <Button variant="outline" onClick={retry}>
              Réessayer
            </Button>
          </div>
        ) : products.length > 0 ? (
          <>
            <div className={PRODUCT_GRID}>
              {products.map((product, index) => (
                <Link
                  key={product.id}
                  to={product.url ?? `/product/${product.slug ?? product.id}`}
                  className="product-card-enter"
                  style={{ '--i': Math.min(index, 12) }}
                >
                  <ProductCard {...product} useImageUrl />
                </Link>
              ))}

              {/* Trailing placeholders from the loading grid: they vanish one
                  by one until the grid matches the actual result count. */}
              {Array.from({ length: leftoverSkeletons }).map((_, index) => (
                <ProductCardSkeleton key={`leftover-${index}`} />
              ))}
            </div>

            <Pagination page={page} totalPages={totalPages} onChange={changePage} />
          </>
        ) : (
          <div className="flex flex-col items-center justify-center gap-6 py-20 text-center">
            <SearchX size={72} strokeWidth={1.5} aria-hidden="true" className="text-white/20" />

            <div className="max-w-md">
              <p className="font-body text-2xl font-semibold text-white/90">Aucun résultat</p>
              <p className="mt-2 font-body text-base text-white/50">
                {q
                  ? 'Essayez avec d’autres mots-clés ou retirez des filtres.'
                  : 'Aucun produit ne correspond aux filtres sélectionnés.'}
              </p>
            </div>

            <Button variant="outline" onClick={resetAll}>
              Réinitialiser la recherche
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

export default SearchPage
