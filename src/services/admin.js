import { api } from './api'

export async function getStats() {
  const { data } = await api.get('/admin/stats')
  return data
}

export async function getSupplierProducts(params = {}) {
  const { data } = await api.get('/admin/supplier-products', { params })
  return data
}

export async function getSupplierProductsMeta() {
  const { data } = await api.get('/admin/supplier-products/meta')
  return data
}

export async function getSupplierProduct(id) {
  const { data } = await api.get(`/admin/supplier-products/${id}`)
  return data
}

export async function updateSupplierProduct(id, payload) {
  const { data } = await api.patch(`/admin/supplier-products/${id}`, payload)
  return data
}

export async function previewSupplierProductSteam(id, params = {}) {
  const { data } = await api.get(`/admin/supplier-products/${id}/steam-preview`, { params })
  return data
}

export async function searchSteamApps(params = {}) {
  const { data } = await api.get('/admin/steam/search', { params })
  return data
}

/**
 * Upload an image to the backend and return its public URL.
 * Axios sets the multipart boundary automatically for FormData bodies.
 */
export async function uploadAdminImage(file) {
  const formData = new FormData()
  formData.append('file', file)
  const { data } = await api.post('/admin/uploads/images', formData)
  return data
}

export async function refreshSupplierProductOffers(id) {
  const { data } = await api.post(`/admin/supplier-products/${id}/refresh-offers`)
  return data
}

export async function bulkUpdateSupplierProducts(ids, action) {
  const { data } = await api.post('/admin/supplier-products/bulk', { ids, action })
  return data
}

export async function getCatalogFamilies(params = {}) {
  const { data } = await api.get('/admin/catalog-families', { params })
  return data
}

export async function getCatalogFamily(id) {
  const { data } = await api.get(`/admin/catalog-families/${id}`)
  return data
}

export async function createCatalogFamily(payload) {
  const { data } = await api.post('/admin/catalog-families', payload)
  return data
}

export async function updateCatalogFamily(id, payload) {
  const { data } = await api.patch(`/admin/catalog-families/${id}`, payload)
  return data
}

export async function deleteCatalogFamily(id) {
  const { data } = await api.delete(`/admin/catalog-families/${id}`)
  return data
}

export async function reorderCatalogFamilyItems(id, itemIds) {
  const { data } = await api.patch(`/admin/catalog-families/${id}/items-order`, { itemIds })
  return data
}

export async function mergeCatalogFamilies(targetId, sourceFamilyId) {
  const { data } = await api.post(`/admin/catalog-families/${targetId}/merge`, { sourceFamilyId })
  return data
}

export async function changeCatalogItemSource(id, payload) {
  const { data } = await api.post(`/admin/catalog-items/${id}/source-product`, payload)
  return data
}

export async function getCatalogItems(params = {}) {
  const { data } = await api.get('/admin/catalog-items', { params })
  return data
}

export async function getCatalogItem(id) {
  const { data } = await api.get(`/admin/catalog-items/${id}`)
  return data
}

export async function createCatalogItem(payload) {
  const { data } = await api.post('/admin/catalog-items', payload)
  return data
}

export async function updateCatalogItem(id, payload) {
  const { data } = await api.patch(`/admin/catalog-items/${id}`, payload)
  return data
}

export async function refreshCatalogItemOffers(id) {
  const { data } = await api.post(`/admin/catalog-items/${id}/refresh-offers`)
  return data
}

export async function refreshCatalogItemReferencePrice(id) {
  const { data } = await api.post(`/admin/catalog-items/${id}/reference-price/refresh`)
  return data
}

export async function importCatalogItemSteamDescription(id, payload = {}) {
  const { data } = await api.post(`/admin/catalog-items/${id}/steam-description`, payload)
  return data
}

export async function deleteCatalogItem(id) {
  const { data } = await api.delete(`/admin/catalog-items/${id}`)
  return data
}

export async function publishCatalogItem(id) {
  const { data } = await api.post(`/admin/catalog-items/${id}/publish`)
  return data
}

export async function unpublishCatalogItem(id) {
  const { data } = await api.post(`/admin/catalog-items/${id}/unpublish`)
  return data
}

export async function archiveCatalogItem(id) {
  const { data } = await api.post(`/admin/catalog-items/${id}/archive`)
  return data
}

export async function selectPrimaryOffer(id, offerId) {
  const { data } = await api.post(`/admin/catalog-items/${id}/primary-offer/${offerId}`)
  return data
}

export async function selectCheapestOffer(id) {
  const { data } = await api.post(`/admin/catalog-items/${id}/primary-offer/cheapest`)
  return data
}

export async function markOutOfStock(id) {
  const { data } = await api.post(`/admin/catalog-items/${id}/mark-out-of-stock`)
  return data
}

export async function resetStock(id) {
  const { data } = await api.post(`/admin/catalog-items/${id}/reset-stock`)
  return data
}

export async function getOfferIssues() {
  const { data } = await api.get('/admin/catalog-items/offer-issues')
  return data
}

export async function getPlatforms() {
  const { data } = await api.get('/admin/platforms')
  return data
}

export async function createPlatform(payload) {
  const { data } = await api.post('/admin/platforms', payload)
  return data
}

export async function updatePlatform(id, payload) {
  const { data } = await api.patch(`/admin/platforms/${id}`, payload)
  return data
}

/* ---------------------------------------------------------------- *
 * Kinguin purchases (buy a key from the prepaid balance and store it)
 * ---------------------------------------------------------------- */

export async function getKinguinOrders(params = {}) {
  const { data } = await api.get('/admin/kinguin-orders', { params })
  return data
}

export async function getKinguinOrderMeta(environment) {
  const { data } = await api.get('/admin/kinguin-orders/meta', {
    params: environment ? { environment } : undefined,
  })
  return data
}

export async function getKinguinOrder(id) {
  const { data } = await api.get(`/admin/kinguin-orders/${id}`)
  return data
}

export async function searchKinguinProducts(params = {}) {
  const { data } = await api.get('/admin/kinguin-orders/products', { params })
  return data
}

export async function getKinguinPlatforms(environment) {
  const { data } = await api.get('/admin/kinguin-orders/platforms', {
    params: environment ? { environment } : undefined,
  })
  return data
}

export async function getKinguinRegions(environment) {
  const { data } = await api.get('/admin/kinguin-orders/regions', {
    params: environment ? { environment } : undefined,
  })
  return data
}

export async function getKinguinCountries() {
  const { data } = await api.get('/admin/kinguin-orders/countries')
  return data
}

export async function createKinguinOrder(payload) {
  const { data } = await api.post('/admin/kinguin-orders', payload)
  return data
}

export async function refreshKinguinOrder(id) {
  const { data } = await api.post(`/admin/kinguin-orders/${id}/refresh`)
  return data
}

export async function revealKinguinOrderKeys(id) {
  const { data } = await api.post(`/admin/kinguin-orders/${id}/reveal-keys`)
  return data
}

