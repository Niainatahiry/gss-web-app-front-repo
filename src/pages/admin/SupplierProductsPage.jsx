import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ExternalLink, Plus, RefreshCw, Search } from 'lucide-react'
import {
  bulkUpdateSupplierProducts,
  createCatalogItem,
  getCatalogFamilies,
  getSupplierProduct,
  getSupplierProducts,
  getSupplierProductsMeta,
  updateSupplierProduct,
} from '../../services/admin'
import { REGION_OPTIONS, regionLabel } from '../../constants/regions'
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
  Textarea,
  Th,
} from '../../components/admin/AdminUI'

const CONTENT_TYPES = ['GAME', 'DLC', 'SEASON_PASS', 'BUNDLE', 'SOUNDTRACK', 'SOFTWARE', 'SUBSCRIPTION', 'OTHER']
const DELIVERY_TYPES = ['KEY', 'ALTERGIFT', 'ACCOUNT', 'ACCESS', 'OTHER']
const EDITIONS = ['STANDARD', 'DELUXE', 'ULTIMATE', 'GOLD', 'PREMIUM', 'COMPLETE', 'DEFINITIVE', 'GOTY', 'COLLECTORS', 'LIMITED', 'OTHER']
const CURATION = ['NEW', 'IN_REVIEW', 'CURATED', 'IGNORED']

const EMPTY_FILTERS = {
  q: '',
  platform: '',
  regionId: '',
  curationStatus: '',
  contentType: '',
  deliveryType: '',
  madagascarVerification: '',
}

function curationTone(status) {
  return {
    NEW: 'warning',
    IN_REVIEW: 'info',
    CURATED: 'success',
    IGNORED: 'danger',
  }[status] ?? 'neutral'
}

export default function SupplierProductsPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [page, setPage] = useState(1)
  const [data, setData] = useState({ items: [], totalItems: 0, pageSize: 30 })
  const [meta, setMeta] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedIds, setSelectedIds] = useState([])
  const [detail, setDetail] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [form, setForm] = useState(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [createForm, setCreateForm] = useState(null)
  const [families, setFamilies] = useState([])
  const [saving, setSaving] = useState(false)


  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { ...filters, page, limit: 30 }
      Object.keys(params).forEach((key) => params[key] === '' && delete params[key])
      const result = await getSupplierProducts(params)
      setData(result)
    } finally {
      setLoading(false)
    }
  }, [filters, page])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    getSupplierProductsMeta()
      .then((metaData) => setMeta(metaData))
      .catch(() => {})
  }, [])

  function updateFilter(key, value) {
    setPage(1)
    setFilters((current) => ({ ...current, [key]: value }))
  }

  function toggleSelected(id) {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id]
    )
  }

  function toggleAll() {
    const ids = data.items.map((item) => item.id)
    setSelectedIds((current) => (current.length === ids.length ? [] : ids))
  }

  async function bulk(action) {
    if (selectedIds.length === 0) return
    await bulkUpdateSupplierProducts(selectedIds, action)
    setSelectedIds([])
    await load()
  }

  async function openDetail(id) {
    setDetailLoading(true)
    setDetail(null)
    try {
      const product = await getSupplierProduct(id)
      setDetail(product)
      setForm({
        contentType: product.contentType ?? '',
        deliveryType: product.deliveryType ?? '',
        edition: product.edition ?? '',
        curationStatus: product.curationStatus,
        classificationLocked: product.classificationLocked,
        curationNote: product.curationNote ?? '',
      })
    } finally {
      setDetailLoading(false)
    }
  }

  async function saveDetail() {
    if (!detail) return
    setSaving(true)
    try {
      const updated = await updateSupplierProduct(detail.id, form)
      setDetail(updated)
      setForm({
        contentType: updated.contentType ?? '',
        deliveryType: updated.deliveryType ?? '',
        edition: updated.edition ?? '',
        curationStatus: updated.curationStatus,
        classificationLocked: updated.classificationLocked,
        curationNote: updated.curationNote ?? '',
      })
      await load()
    } catch (error) {
      window.alert(error.response?.data?.message ?? 'Enregistrement impossible.')
    } finally {
      setSaving(false)
    }
  }

  async function submitCreate() {
    if (!detail || !createForm) return
    setSaving(true)
    try {
      const created = await createCatalogItem({
        sourceProductId: detail.id,
        familyId: createForm.familyId,
        name: createForm.name,
        regionCode: createForm.regionCode,
        imageUrl: createForm.imageUrl,
        contentType: createForm.contentType,
        deliveryType: createForm.deliveryType,
        edition: createForm.edition || null,
        primaryOfferId: createForm.primaryOfferId || null,
      })
      setCreateOpen(false)
      navigate(`/admin/catalog/${created.id}`)
    } catch (error) {
      window.alert(error.response?.data?.message ?? 'Création impossible.')
    } finally {
      setSaving(false)
    }
  }

  const allSelected = data.items.length > 0 && selectedIds.length === data.items.length

  return (
    <div>
      <PageHeader
        title="Inbox fournisseur"
        subtitle="Tous les produits Kinguin. Trie, classe et transforme-les en fiches catalogue."
        actions={
          <>
            <Button variant="secondary" onClick={load}>
              <RefreshCw size={16} />
              Rafraîchir
            </Button>
            <Button variant="outline" onClick={() => setFilters(EMPTY_FILTERS)}>
              Réinitialiser
            </Button>
          </>
        }
      />

      <Panel className="mb-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
          <Field label="Recherche" className="xl:col-span-2">
            <div className="relative">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
              <Input
                value={filters.q}
                onChange={(event) => updateFilter('q', event.target.value)}
                placeholder="Nom du produit…"
                className="pl-9"
              />
            </div>
          </Field>

          <Field label="Plateforme">
            <Select value={filters.platform} onChange={(event) => updateFilter('platform', event.target.value)}>
              <option value="">Toutes</option>
              {(meta?.platforms ?? []).map((platform) => (
                <option key={platform.value} value={platform.value}>
                  {platform.value} ({platform.count})
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Région brute">
            <Select value={filters.regionId} onChange={(event) => updateFilter('regionId', event.target.value)}>
              <option value="">Toutes</option>
              {(meta?.regions ?? []).map((region) => (
                <option key={region.id} value={region.id}>
                  {region.id} · {region.label} ({region.count})
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Curation">
            <Select value={filters.curationStatus} onChange={(event) => updateFilter('curationStatus', event.target.value)}>
              <option value="">Tous</option>
              {CURATION.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </Select>
          </Field>

          <Field label="Livraison">
            <Select value={filters.deliveryType} onChange={(event) => updateFilter('deliveryType', event.target.value)}>
              <option value="">Tous</option>
              {DELIVERY_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </Select>
          </Field>

          <Field label="Madagascar">
            <Select value={filters.madagascarVerification} onChange={(event) => updateFilter('madagascarVerification', event.target.value)}>
              <option value="">Tous</option>
              <option value="AUTO_OK">OK automatique</option>
              <option value="TO_VERIFY">À vérifier</option>
              <option value="VERIFIED">Vérifié</option>
            </Select>
          </Field>
        </div>

        {selectedIds.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-control bg-secondary/10 px-3 py-2">
            <span className="font-body text-sm text-secondary-100">{selectedIds.length} sélectionné(s)</span>
            <Button variant="secondary" onClick={() => bulk('IGNORED')}>Ignorer</Button>
            <Button variant="secondary" onClick={() => bulk('IN_REVIEW')}>En revue</Button>
            <Button variant="secondary" onClick={() => bulk('CURATED')}>Curaté</Button>
            <Button variant="ghost" onClick={() => setSelectedIds([])}>Annuler</Button>
          </div>
        )}
      </Panel>

      {loading ? (
        <Loading label="Chargement des produits fournisseur…" />
      ) : data.items.length === 0 ? (
        <EmptyState
          title="Aucun produit"
          description="Modifie les filtres ou lance le sync Kinguin."
        />
      ) : (
        <Panel className="p-0">
          <Table>
            <thead className="bg-white/5">
              <tr>
                <Th className="w-10">
                  <input type="checkbox" checked={allSelected} onChange={toggleAll} className="h-4 w-4 accent-secondary" />
                </Th>
                <Th>Produit</Th>
                <Th>Plateforme</Th>
                <Th>Région brute</Th>
                <Th>Suggestion</Th>
                <Th>Classement</Th>
                <Th>Curation</Th>
                <Th>Madagascar</Th>
                <Th>Offres</Th>
                <Th />
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {data.items.map((item) => (
                <tr
                  key={item.id}
                  className="cursor-pointer transition-colors hover:bg-white/5"
                  onClick={() => openDetail(item.id)}
                >
                  <Td>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(item.id)}
                      onChange={() => toggleSelected(item.id)}
                      onClick={(event) => event.stopPropagation()}
                      className="h-4 w-4 accent-secondary"
                    />
                  </Td>
                  <Td>
                    <div className="flex items-center gap-3">
                      <img src={item.imageUrl} alt="" className="h-10 w-10 rounded object-cover ring-1 ring-white/10" />
                      <div className="min-w-0">
                        <p className="max-w-md truncate font-semibold text-white/85">{item.name}</p>
                        <p className="font-body text-xs text-white/35">#{item.id} · {item.supplierProductId}</p>
                      </div>
                    </div>
                  </Td>
                  <Td>{item.platform}</Td>
                  <Td>
                    <p className="text-white/65">{item.regionLimitations || '—'}</p>
                    <p className="font-body text-xs text-white/30">ID {item.regionId}</p>
                  </Td>
                  <Td>
                    <div className="flex flex-wrap gap-1">
                      <Badge tone="info">{item.platformSuggestion}</Badge>
                      <Badge tone={item.regionSuggestion ? 'accent' : 'warning'}>
                        {item.regionSuggestion ?? 'À mapper'}
                      </Badge>
                    </div>
                  </Td>
                  <Td>
                    <div className="flex flex-wrap gap-1">
                      <Badge>{item.contentType ?? '—'}</Badge>
                      <Badge tone="accent">{item.deliveryType ?? '—'}</Badge>
                      {item.edition && <Badge>{item.edition}</Badge>}
                    </div>
                  </Td>
                  <Td>
                    <Badge tone={curationTone(item.curationStatus)}>{item.curationStatus}</Badge>
                  </Td>
                  <Td>
                    <Badge
                      tone={
                        item.madagascarVerification === 'TO_VERIFY'
                          ? 'warning'
                          : item.madagascarVerification === 'VERIFIED'
                            ? 'success'
                            : 'neutral'
                      }
                    >
                      {item.madagascarVerification === 'TO_VERIFY'
                        ? 'À vérifier'
                        : item.madagascarVerification === 'VERIFIED'
                          ? 'Vérifié'
                          : 'OK auto'}
                    </Badge>
                  </Td>
                  <Td>{item.offersCount}</Td>
                  <Td>
                    <Button variant="ghost" onClick={(event) => { event.stopPropagation(); openDetail(item.id) }}>
                      <ExternalLink size={15} />
                    </Button>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Panel>
      )}

      <Pagination
        page={page}
        pageSize={data.pageSize ?? 30}
        totalItems={data.totalItems ?? 0}
        onPageChange={setPage}
      />

      <Modal
        open={detailLoading || Boolean(detail)}
        title={detail ? `Produit #${detail.id}` : 'Chargement…'}
        onClose={() => { setDetail(null); setDetailLoading(false) }}
        footer={
          detail && form ? (
            <>
              {detail.catalogItem ? (
                <Button variant="secondary" onClick={() => navigate(`/admin/catalog/${detail.catalogItem}`)}>
                  <ExternalLink size={16} />
                  Ouvrir la fiche existante
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  onClick={async () => {
                    setCreateForm({
                      name: detail.name,
                      platformCode: detail.platformSuggestion ?? 'OTHER',
                      familyId: searchParams.get('family') ?? '',
                      regionCode: detail.regionSuggestion ?? '',
                      imageUrl: detail.imageUrl ?? '',
                      contentType: detail.contentType ?? 'GAME',
                      deliveryType: detail.deliveryType ?? 'KEY',
                      edition: detail.edition ?? '',
                      primaryOfferId: detail.offers?.find((offer) => offer.status === 'ACTIVE')?.id ?? '',
                    })
                    try {
                      const data = await getCatalogFamilies({ limit: 100 })
                      setFamilies(data.items ?? [])
                    } catch {
                      setFamilies([])
                    }
                    setCreateOpen(true)
                  }}
                >
                  <Plus size={16} />
                  Créer une fiche catalogue
                </Button>
              )}
              <Button onClick={saveDetail} disabled={saving}>
                {saving ? 'Enregistrement…' : 'Enregistrer le classement'}
              </Button>
            </>
          ) : null
        }
      >
        {detailLoading ? (
          <Loading />
        ) : detail && form ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start gap-4">
              <img src={detail.imageUrl} alt="" className="h-28 w-28 rounded-card object-cover ring-1 ring-white/10" />
              <div className="min-w-0 flex-1">
                <p className="font-body text-lg font-semibold text-white/90">{detail.name}</p>
                <p className="mt-1 font-body text-sm text-white/40">
                  {detail.platform} · {detail.regionLimitations} · ID {detail.regionId}
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  <Badge tone="info">Suggestion {detail.platformSuggestion}</Badge>
                  <Badge tone={detail.regionSuggestion ? 'accent' : 'warning'}>
                    Suggestion {detail.regionSuggestion ? regionLabel(detail.regionSuggestion) : 'Autre'}
                  </Badge>
                  <Badge tone={detail.availableInMadagascar ? 'success' : 'danger'}>
                    {detail.availableInMadagascar ? 'Disponible MG' : 'Indisponible MG'}
                  </Badge>
                  <Badge
                    tone={
                      detail.madagascarVerification === 'TO_VERIFY'
                        ? 'warning'
                        : detail.madagascarVerification === 'VERIFIED'
                          ? 'success'
                          : 'neutral'
                    }
                  >
                    {detail.madagascarVerification === 'TO_VERIFY'
                      ? 'À vérifier MG'
                      : detail.madagascarVerification === 'VERIFIED'
                        ? 'Vérifié MG'
                        : 'OK automatique'}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="rounded-control bg-white/5 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-body text-xs uppercase tracking-wide text-white/35">Exclusions pays Kinguin</p>
                  <p className="mt-1 font-body text-sm text-white/65">
                    {(detail.countryExclusions ?? []).length
                      ? detail.countryExclusions.join(', ')
                      : 'Aucune exclusion explicite'}
                  </p>
                </div>
                {detail.kinguinId && (
                  <a
                    href={`https://www.kinguin.net/category/${detail.kinguinId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-body text-sm text-secondary-100 hover:underline"
                  >
                    Vérifier chez Kinguin <ExternalLink size={14} />
                  </a>
                )}
              </div>
              {detail.madagascarVerification === 'TO_VERIFY' && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    disabled={saving}
                    onClick={async () => {
                      setSaving(true)
                      try {
                        const updated = await updateSupplierProduct(detail.id, { madagascarVerification: 'VERIFIED' })
                        setDetail(updated)
                      } finally {
                        setSaving(false)
                      }
                    }}
                  >
                    Marquer vérifié Madagascar
                  </Button>
                  <Button
                    variant="outline"
                    disabled={saving}
                    onClick={async () => {
                      setSaving(true)
                      try {
                        await bulkUpdateSupplierProducts([detail.id], 'IGNORED')
                        setDetail(null)
                        await load()
                      } finally {
                        setSaving(false)
                      }
                    }}
                  >
                    Ignorer le produit
                  </Button>
                </div>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Type de contenu">
                <Select value={form.contentType} onChange={(event) => setForm({ ...form, contentType: event.target.value })}>
                  <option value="">—</option>
                  {CONTENT_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
                </Select>
              </Field>
              <Field label="Type de livraison">
                <Select value={form.deliveryType} onChange={(event) => setForm({ ...form, deliveryType: event.target.value })}>
                  <option value="">—</option>
                  {DELIVERY_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
                </Select>
              </Field>
              <Field label="Édition">
                <Select value={form.edition} onChange={(event) => setForm({ ...form, edition: event.target.value })}>
                  <option value="">—</option>
                  {EDITIONS.map((edition) => <option key={edition} value={edition}>{edition}</option>)}
                </Select>
              </Field>
              <Field label="Statut de curation">
                <Select value={form.curationStatus} onChange={(event) => setForm({ ...form, curationStatus: event.target.value })}>
                  {CURATION.map((status) => <option key={status} value={status}>{status}</option>)}
                </Select>
              </Field>
              <Field label="Verrouiller le classement" hint="Le classifieur automatique ne modifiera plus ces champs.">
                <label className="flex h-[38px] items-center gap-2 rounded-control border border-white/10 bg-primary-700/60 px-3 font-body text-sm text-white/70">
                  <input
                    type="checkbox"
                    checked={form.classificationLocked}
                    onChange={(event) => setForm({ ...form, classificationLocked: event.target.checked })}
                    className="h-4 w-4 accent-secondary"
                  />
                  Classification verrouillée
                </label>
              </Field>
              <Field label="Note de curation" className="sm:col-span-2 lg:col-span-3">
                <Textarea value={form.curationNote} onChange={(event) => setForm({ ...form, curationNote: event.target.value })} />
              </Field>
            </div>

            <div>
              <h3 className="mb-2 font-heading text-2xl text-white/90">Offres ({detail.offers?.length ?? 0})</h3>
              <div className="overflow-hidden rounded-card ring-1 ring-white/10">
                <table className="min-w-full divide-y divide-white/10 font-body text-sm">
                  <thead className="bg-white/5">
                    <tr>
                      <Th>Vendeur</Th>
                      <Th>Prix EUR</Th>
                      <Th>Prix MGA</Th>
                      <Th>Stock</Th>
                      <Th>Précommande</Th>
                      <Th>Statut</Th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {(detail.offers ?? []).map((offer) => (
                      <tr key={offer.id}>
                        <Td>{offer.merchant ?? '—'}</Td>
                        <Td>{Number(offer.supplierPrice).toFixed(2)} €</Td>
                        <Td>{offer.sellingPrice != null ? `${Number(offer.sellingPrice).toLocaleString('fr-MG')} Ar` : '—'}</Td>
                        <Td>{offer.qty}</Td>
                        <Td>{offer.isPreorder ? 'Oui' : 'Non'}</Td>
                        <Td><Badge tone={offer.status === 'ACTIVE' ? 'success' : 'danger'}>{offer.status}</Badge></Td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={createOpen}
        title="Créer une fiche catalogue"
        onClose={() => setCreateOpen(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>Annuler</Button>
            <Button onClick={submitCreate} disabled={saving || !createForm?.familyId}>
              {saving ? 'Création…' : 'Créer la fiche'}
            </Button>
          </>
        }
      >
        {createForm && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Nom de la fiche" className="sm:col-span-2">
              <Input value={createForm.name} onChange={(event) => setCreateForm({ ...createForm, name: event.target.value })} />
            </Field>
            <Field
              label="Famille"
              className="sm:col-span-2"
              hint="La fiche doit être rattachée à une famille existante. La plateforme vient de la famille."
            >
              <Select
                value={createForm.familyId}
                onChange={(event) => setCreateForm({ ...createForm, familyId: event.target.value })}
              >
                <option value="">Choisir une famille…</option>
                {families.map((family) => (
                  <option key={family.id} value={family.id}>
                    {family.name} · {family.platform?.label ?? family.platformCode} (#{family.id})
                  </option>
                ))}
              </Select>
            </Field>
            {families.length === 0 && (
              <div className="sm:col-span-2 rounded-control border border-amber-500/30 bg-amber-500/10 px-3 py-2 font-body text-sm text-amber-200">
                Aucune famille existante.
                <Link to="/admin/families/new" className="ml-1 underline">Créer une famille</Link>
              </div>
            )}
            <Field label="Plateforme">
              <div className="rounded-control border border-white/10 bg-primary-700/30 px-3 py-2 font-body text-sm text-white/55">
                {families.find((family) => Number(family.id) === Number(createForm.familyId))?.platform?.label
                  ?? detail?.platformSuggestion
                  ?? '—'}
              </div>
            </Field>
            <Field label="Région">
              <Select value={createForm.regionCode} onChange={(event) => setCreateForm({ ...createForm, regionCode: event.target.value })}>
                <option value="">Choisir…</option>
                {REGION_OPTIONS.map((region) => <option key={region.value} value={region.value}>{region.label}</option>)}
              </Select>
            </Field>
            <Field label="Image URL" className="sm:col-span-2">
              <Input value={createForm.imageUrl} onChange={(event) => setCreateForm({ ...createForm, imageUrl: event.target.value })} />
            </Field>
            <Field label="Type de contenu">
              <Select value={createForm.contentType} onChange={(event) => setCreateForm({ ...createForm, contentType: event.target.value })}>
                {CONTENT_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
              </Select>
            </Field>
            <Field label="Type de livraison">
              <Select value={createForm.deliveryType} onChange={(event) => setCreateForm({ ...createForm, deliveryType: event.target.value })}>
                {DELIVERY_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
              </Select>
            </Field>
            <Field label="Édition">
              <Select value={createForm.edition} onChange={(event) => setCreateForm({ ...createForm, edition: event.target.value })}>
                <option value="">—</option>
                {EDITIONS.map((edition) => <option key={edition} value={edition}>{edition}</option>)}
              </Select>
            </Field>
            <Field label="Offre principale">
              <Select value={createForm.primaryOfferId} onChange={(event) => setCreateForm({ ...createForm, primaryOfferId: event.target.value })}>
                <option value="">Choisir plus tard</option>
                {(detail?.offers ?? []).map((offer) => (
                  <option key={offer.id} value={offer.id}>
                    {offer.merchant} · {Number(offer.supplierPrice).toFixed(2)} € · stock {offer.qty}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        )}
      </Modal>
    </div>
  )
}
