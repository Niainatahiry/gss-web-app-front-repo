import { api } from './api'

const ORDER_FIELDS = new Set(['name', 'createdAt', 'price', 'discount'])

const DEFAULT_SORT = 'createdAt:desc'

function mapProduct(product) {
  return {
    id: product.id,
    slug: product.slug,
    productName: product.name,
    imageUrl: product.imageUrl,
    thumbnailUrl: product.thumbnailUrl,
    coverPortraitUrl: product.coverPortraitUrl,
    coverSquareUrl: product.coverSquareUrl,
    discount: product.discount,
    originalPrice: product.originalPrice,
    salePrice: product.price,
    currency: product.currency,
    platform: product.platform?.label ?? product.platformCode ?? 'PC',
    platformCode: product.platformCode,
    regionCode: product.regionCode,
    regionLabel: product.region?.label ?? product.regionCode,
    releaseDate: product.releaseDate,
    genres: product.genres ?? [],
    inStock: product.inStock,
    deliveryType: product.deliveryType,
    contentType: product.contentType,
    edition: product.edition,
    editionName: product.editionName,
    sortOrder: product.sortOrder,
    url: product.url,
    familyId: product.familyId,
    familyName: product.familyName,
    familySlug: product.familySlug,
    variantKey: product.variantKey,
    isBase: product.isBase,
    launcherLogo: product.platform?.logoUrl ?? null,
  }
}

function parseSort(sort) {
  const [field, direction] = (sort || DEFAULT_SORT).split(':')

  return {
    field: ORDER_FIELDS.has(field) ? field : 'createdAt',
    direction: direction === 'asc' ? 'asc' : 'desc',
  }
}

/**
 * Search the curated catalog. Only published catalog items are returned by
 * the backend; raw supplier products are never exposed to the storefront.
 */
export async function searchProducts({
  q,
  platforms = [],
  page = 1,
  sort = DEFAULT_SORT,
  signal,
} = {}) {
  const { field, direction } = parseSort(sort)
  const params = new URLSearchParams()

  params.set('page', String(page))
  params.set('limit', '30')

  if (q) {
    params.set('q', q)
  }

  platforms.forEach((platform) => params.append('platform[]', platform))

  params.set(`order`, `${field}:${direction}`)

  const { data } = await api.get('/catalog', { params, signal })

  return {
    products: (data.items ?? []).map(mapProduct),
    totalItems: data.totalItems ?? 0,
    page: data.page ?? page,
  }
}

/**
 * Fetch the filter options that actually exist in the published catalog.
 */
export async function fetchProductFacets({ signal } = {}) {
  const { data } = await api.get('/catalog/facets', { signal })

  return {
    platforms: data.platforms ?? [],
    genres: data.genres ?? [],
    price: data.price ?? { min: 0, max: 0 },
  }
}

export async function fetchCatalogItem(idOrSlug, { signal } = {}) {
  const { data } = await api.get(`/catalog/${encodeURIComponent(idOrSlug)}`, { signal })
  return data
}

export async function fetchCatalogFamily(platformCode, familySlug, { signal } = {}) {
  const { data } = await api.get(
    `/catalog/families/${encodeURIComponent(platformCode)}/${encodeURIComponent(familySlug)}`,
    { signal }
  )
  return data
}
