import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink, RefreshCw, Trash2 } from 'lucide-react'
import {
  archiveCatalogItem,
  changeCatalogItemSource,
  deleteCatalogItem,
  getCatalogFamily,
  getCatalogItem,
  getSupplierProducts,
  markOutOfStock,
  publishCatalogItem,
  resetStock,
  selectCheapestOffer,
  selectPrimaryOffer,
  unpublishCatalogItem,
  updateCatalogItem,
} from '../../services/admin'
import { REGION_OPTIONS } from '../../constants/regions'
import {
  Badge,
  Button,
  Field,
  Input,
  Loading,
  Modal,
  PageHeader,
  Panel,
  Select,
  Td,
  Textarea,
  Th,
} from '../../components/admin/AdminUI'

const CONTENT_TYPES = ['GAME', 'DLC', 'SEASON_PASS', 'BUNDLE', 'SOUNDTRACK', 'SOFTWARE', 'SUBSCRIPTION', 'OTHER']
const DELIVERY_TYPES = ['KEY', 'ALTERGIFT', 'ACCOUNT', 'ACCESS', 'OTHER']
const EDITIONS = ['STANDARD', 'DELUXE', 'ULTIMATE', 'GOLD', 'PREMIUM', 'COMPLETE', 'DEFINITIVE', 'GOTY', 'COLLECTORS', 'LIMITED', 'OTHER']

function formatPrice(value) {
  return value == null ? '—' : `${Number(value).toLocaleString('fr-MG')} Ar`
}

function splitList(value) {
  return value
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
}

function toForm(item) {
  return {
    name: item.name ?? '',
    slug: item.slug ?? '',
    description: item.description ?? '',
    editionContent: item.editionContent ?? '',
    editionTitle: item.editionTitle ?? '',
    editionContentEdition: item.editionContentEdition ?? '',
    imageUrl: item.imageUrl ?? '',
    platformCode: item.platformCode ?? '',
    regionCode: item.regionCode ?? '',
    contentType: item.contentType ?? 'GAME',
    edition: item.edition ?? '',
    deliveryType: item.deliveryType ?? 'KEY',
    status: item.status,
    familyId: item.familyId ?? '',
    variantKey: item.variantKey ?? '',
    isBase: item.isBase ?? false,
    genres: (item.genres ?? []).join(', '),
  }
}

export default function CatalogItemPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [item, setItem] = useState(null)
  const [form, setForm] = useState(null)
  const [familyDetail, setFamilyDetail] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [busy, setBusy] = useState(false)
  const [sourceOpen, setSourceOpen] = useState(false)
  const [sourceCandidates, setSourceCandidates] = useState([])
  const [sourceQuery, setSourceQuery] = useState('')
  const [selectedSource, setSelectedSource] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getCatalogItem(id)
      setItem(data)
      setForm(toForm(data))
      if (data.familyId) {
        try {
          setFamilyDetail(await getCatalogFamily(data.familyId))
        } catch {
          setFamilyDetail(null)
        }
      } else {
        setFamilyDetail(null)
      }
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  const issue = useMemo(() => {
    if (!item) return false
    return item.status === 'PUBLISHED' && !item.manualOutOfStock && (!item.primaryOfferId || !item.inStock)
  }, [item])

  const madagascarBlocked = item?.madagascarVerification === 'TO_VERIFY'

  async function save() {
    if (!form) return
    setSaving(true)
    try {
      const updated = await updateCatalogItem(id, {
        name: form.name,
        slug: form.slug,
        description: form.description,
        editionContent: form.editionContent || null,
        editionTitle: form.editionTitle || null,
        editionContentEdition: form.editionContentEdition || null,
        imageUrl: form.imageUrl,
        regionCode: form.regionCode,
        contentType: form.contentType,
        edition: form.edition || null,
        deliveryType: form.deliveryType,
        variantKey: form.variantKey,
        isBase: form.isBase,
        genres: splitList(form.genres),
      })
      setItem(updated)
      setForm(toForm(updated))
      await load()
    } catch (error) {
      window.alert(error.response?.data?.message ?? 'Enregistrement impossible.')
    } finally {
      setSaving(false)
    }
  }

  async function runAction(action) {
    setBusy(true)
    try {
      await action()
      await load()
    } catch (error) {
      window.alert(error.response?.data?.message ?? 'Action impossible.')
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (!window.confirm('Supprimer définitivement cette fiche catalogue ?')) return
    setBusy(true)
    try {
      await deleteCatalogItem(id)
      navigate('/admin/catalog')
    } finally {
      setBusy(false)
    }
  }

  async function openSourceModal() {
    setSourceOpen(true)
    setSelectedSource('')
    setSourceQuery(item.familyName ?? item.name ?? '')
    try {
      const data = await getSupplierProducts({
        q: item.familyName ?? item.name ?? '',
        platform: item.platformCode,
        limit: 50,
      })
      setSourceCandidates((data.items ?? []).filter((candidate) => candidate.id !== item.sourceProductId))
    } catch {
      setSourceCandidates([])
    }
  }

  async function searchSourceCandidates(query) {
    setSourceQuery(query)
    if (!query.trim()) {
      setSourceCandidates([])
      return
    }
    try {
      const data = await getSupplierProducts({ q: query, platform: item.platformCode, limit: 50 })
      setSourceCandidates((data.items ?? []).filter((candidate) => candidate.id !== item.sourceProductId))
    } catch {
      setSourceCandidates([])
    }
  }

  async function submitSourceChange() {
    if (!selectedSource) return
    setSaving(true)
    try {
      await changeCatalogItemSource(id, { productId: Number(selectedSource) })
      setSourceOpen(false)
      await load()
    } catch (error) {
      window.alert(error.response?.data?.message ?? 'Changement de produit source impossible.')
    } finally {
      setSaving(false)
    }
  }

  if (loading || !item || !form) return <Loading label="Chargement de la fiche…" />

  return (
    <div>
      <PageHeader
        title={item.name}
        subtitle={`Fiche #${item.id} · ${item.sourceProductName ?? 'produit source'} · ${item.regionCode}`}
        actions={
          <>
            <Link to="/admin/catalog">
              <Button variant="ghost"><ArrowLeft size={16} /> Catalogue</Button>
            </Link>
            <Button variant="secondary" onClick={load}><RefreshCw size={16} /> Rafraîchir</Button>
            <Button onClick={save} disabled={saving}>{saving ? 'Enregistrement…' : 'Enregistrer'}</Button>
          </>
        }
      />

      {issue && (
        <Panel className="mb-4 border border-red-500/30 bg-red-500/10">
          <p className="font-body text-sm text-red-200">
            L’offre principale est indisponible. Choisis une autre offre, bascule vers la moins chère ou mets la fiche en rupture.
          </p>
        </Panel>
      )}

      {madagascarBlocked && (
        <Panel className="mb-4 border border-amber-500/30 bg-amber-500/10">
          <p className="font-body text-sm text-amber-200">
            Publication bloquée : le produit source doit d’abord être vérifié pour Madagascar dans l’inbox fournisseur.
          </p>
        </Panel>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <Panel>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading text-2xl text-white/90">Informations publiques</h2>
              <Badge tone={item.status === 'PUBLISHED' ? 'success' : item.status === 'DRAFT' ? 'warning' : 'danger'}>
                {item.status}
              </Badge>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Nom" className="sm:col-span-2">
                <Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
              </Field>
              <Field
                label="Slug"
                className="sm:col-span-2"
                hint={
                  item.status === 'PUBLISHED'
                    ? 'Le slug est verrouillé tant que la fiche est publiée.'
                    : 'Utilisé dans l’URL publique.'
                }
              >
                <Input
                  value={form.slug}
                  onChange={(event) => setForm({ ...form, slug: event.target.value })}
                  disabled={item.status === 'PUBLISHED'}
                />
              </Field>
              <Field label="Image URL" className="sm:col-span-2" hint="La même URL sert de cover et de thumbnail.">
                <Input value={form.imageUrl} onChange={(event) => setForm({ ...form, imageUrl: event.target.value })} />
              </Field>
              <Field label="Description" className="sm:col-span-2">
                <Textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
              </Field>
              <Field label="Titre de l'édition" hint="Titre Steam du bloc édition (ex. Deluxe Edition).">
                <Input value={form.editionTitle} onChange={(event) => setForm({ ...form, editionTitle: event.target.value })} />
              </Field>
              <Field label="Édition du bloc" hint="Édition décrite par le bloc séparé.">
                <Select value={form.editionContentEdition} onChange={(event) => setForm({ ...form, editionContentEdition: event.target.value })}>
                  <option value="">—</option>
                  {EDITIONS.map((edition) => <option key={edition} value={edition}>{edition}</option>)}
                </Select>
              </Field>
              <Field label="Contenu de l'édition (HTML)" className="sm:col-span-2" hint="Bannière, tableau comparatif et liste des bonus. Affiché séparément de la description.">
                <Textarea value={form.editionContent} onChange={(event) => setForm({ ...form, editionContent: event.target.value })} />
              </Field>
              <Field label="Plateforme" hint="Définie par la famille.">
                <div className="rounded-control border border-white/10 bg-primary-700/30 px-3 py-2 font-body text-sm text-white/55">
                  {item.platform?.label ?? item.platformCode ?? '—'}
                </div>
              </Field>
              <Field label="Famille">
                {item.familyId ? (
                  <Link
                    to={`/admin/families/${item.familyId}`}
                    className="flex items-center rounded-control border border-white/10 bg-primary-700/60 px-3 py-2 font-body text-sm text-secondary-100 hover:underline"
                  >
                    {item.familyName} (#{item.familyId})
                  </Link>
                ) : (
                  <div className="rounded-control border border-white/10 bg-primary-700/30 px-3 py-2 font-body text-sm text-white/55">
                    Aucune famille
                  </div>
                )}
              </Field>
              <Field label="Région">
                <Select value={form.regionCode} onChange={(event) => setForm({ ...form, regionCode: event.target.value })}>
                  {REGION_OPTIONS.map((region) => <option key={region.value} value={region.value}>{region.label}</option>)}
                </Select>
              </Field>
              <Field label="Type de contenu">
                <Select value={form.contentType} onChange={(event) => setForm({ ...form, contentType: event.target.value })}>
                  {CONTENT_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
                </Select>
              </Field>
              <Field label="Édition">
                <Select value={form.edition} onChange={(event) => setForm({ ...form, edition: event.target.value })}>
                  <option value="">—</option>
                  {EDITIONS.map((edition) => <option key={edition} value={edition}>{edition}</option>)}
                </Select>
              </Field>
              <Field label="Type de livraison">
                <Select value={form.deliveryType} onChange={(event) => setForm({ ...form, deliveryType: event.target.value })}>
                  {DELIVERY_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
                </Select>
              </Field>
              <Field label="Clé de variante" hint="Identité de la ligne dans la famille. Ex. GAME:DELUXE.">
                <Input value={form.variantKey} onChange={(event) => setForm({ ...form, variantKey: event.target.value })} />
              </Field>
              <Field label="Fiche principale">
                <div className="flex h-[38px] items-center gap-2 rounded-control border border-white/10 bg-primary-700/60 px-3 font-body text-sm text-white/70">
                  <input
                    type="checkbox"
                    checked={form.isBase}
                    onChange={(event) => setForm({ ...form, isBase: event.target.checked })}
                    className="h-4 w-4 accent-secondary"
                  />
                  <span>Fiche de base de la famille</span>
                </div>
              </Field>
              <Field label="Pays exclus (ISO)" hint="Donnée fournisseur en lecture seule.">
                <div className="rounded-control border border-white/10 bg-primary-700/30 px-3 py-2 font-body text-sm text-white/55">
                  {(item.countryExclusions ?? []).length ? item.countryExclusions.join(', ') : 'Aucune exclusion explicite'}
                </div>
              </Field>
              <Field label="Genres">
                <Input value={form.genres} onChange={(event) => setForm({ ...form, genres: event.target.value })} placeholder="Action, RPG, Aventure" />
              </Field>
            </div>

            <div className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4">
              {item.status !== 'PUBLISHED' ? (
                <Button onClick={() => runAction(() => publishCatalogItem(id))} disabled={busy || madagascarBlocked}>
                  Publier
                </Button>
              ) : (
                <Button variant="secondary" onClick={() => runAction(() => unpublishCatalogItem(id))} disabled={busy}>Dépublier</Button>
              )}
              <Button variant="outline" onClick={() => runAction(() => archiveCatalogItem(id))} disabled={busy}>Archiver</Button>
              <Button variant="danger" onClick={remove} disabled={busy}><Trash2 size={16} /> Supprimer</Button>
            </div>
          </Panel>

          <Panel>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading text-2xl text-white/90">
                Membres de la famille ({familyDetail?.items?.length ?? 0})
              </h2>
              {item.familyId && (
                <Link to={`/admin/families/${item.familyId}`}>
                  <Button variant="secondary">Gérer la famille</Button>
                </Link>
              )}
            </div>
            {(familyDetail?.items ?? []).length === 0 ? (
              <p className="font-body text-sm text-white/40">Aucune fiche dans cette famille.</p>
            ) : (
              <div className="space-y-2">
                {familyDetail.items.map((member) => (
                  <Link key={member.id} to={`/admin/catalog/${member.id}`} className="flex items-center gap-3 rounded-control bg-white/5 px-3 py-2 hover:bg-white/10">
                    <img src={member.imageUrl} alt="" className="h-9 w-9 rounded object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-body text-sm text-white/80">
                        {member.name}
                        {member.isBase ? ' · base' : ''}
                      </p>
                      <p className="font-body text-xs text-white/35">
                        {member.variantKey} · {member.contentType} · {member.edition ?? '—'} · {formatPrice(member.price)}
                      </p>
                    </div>
                    <Badge tone={member.status === 'PUBLISHED' ? 'success' : 'warning'}>{member.status}</Badge>
                  </Link>
                ))}
              </div>
            )}
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel>
            <h2 className="mb-3 font-heading text-2xl text-white/90">Produit source</h2>
            {item.sourceProduct ? (
              <div className="space-y-2 font-body text-sm text-white/55">
                <p className="font-semibold text-white/85">{item.sourceProduct.name}</p>
                <p>#{item.sourceProduct.id} · {item.sourceProduct.supplierCode} · {item.sourceProduct.platform}</p>
                <p>Région : {item.sourceProduct.regionLimitations} (ID {item.sourceProduct.regionId})</p>
                <p>Disponible MG : {item.sourceProduct.availableInMadagascar ? 'oui' : 'non'}</p>
                <div className="flex flex-wrap gap-3">
                  <Link to={`/admin/supplier-products?product=${item.sourceProduct.id}`} className="inline-flex items-center gap-1 text-secondary-100 hover:underline">
                    Voir dans l’inbox <ExternalLink size={13} />
                  </Link>
                  {item.sourceProduct.kinguinId && (
                    <a
                      href={`https://www.kinguin.net/category/${item.sourceProduct.kinguinId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-secondary-100 hover:underline"
                    >
                      Vérifier chez Kinguin <ExternalLink size={13} />
                    </a>
                  )}
                </div>
                <Button variant="secondary" onClick={openSourceModal}>
                  Changer le produit source
                </Button>
              </div>
            ) : (
              <p className="font-body text-sm text-white/40">Aucun produit source.</p>
            )}
          </Panel>

          <Panel>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="font-heading text-2xl text-white/90">Offres</h2>
              <Button variant="secondary" onClick={() => runAction(() => selectCheapestOffer(id))} disabled={busy}>
                Moins chère
              </Button>
            </div>

            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge tone={item.inStock ? 'success' : 'danger'}>{item.inStock ? 'En stock' : 'Rupture'}</Badge>
              <Badge tone="accent">{formatPrice(item.price)}</Badge>
              {item.primaryOfferId && <Badge tone="info">Offre #{item.primaryOfferId}</Badge>}
            </div>

            <div className="max-h-80 overflow-y-auto rounded-control ring-1 ring-white/10">
              <table className="min-w-full divide-y divide-white/10 font-body text-xs">
                <thead className="bg-white/5">
                  <tr>
                    <Th>Vendeur</Th>
                    <Th>Prix EUR</Th>
                    <Th>Prix MGA</Th>
                    <Th>Stock</Th>
                    <Th />
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {(item.offers ?? []).map((offer) => (
                    <tr key={offer.id} className={offer.id === item.primaryOfferId ? 'bg-secondary/10' : ''}>
                      <Td>{offer.merchant ?? '—'}</Td>
                      <Td>{Number(offer.supplierPrice).toFixed(2)} €</Td>
                      <Td>{offer.sellingPrice != null ? `${Number(offer.sellingPrice).toLocaleString('fr-MG')} Ar` : '—'}</Td>
                      <Td>{offer.qty}</Td>
                      <Td>
                        <Button
                          variant={offer.id === item.primaryOfferId ? 'ghost' : 'secondary'}
                          disabled={busy || offer.id === item.primaryOfferId}
                          onClick={() => runAction(() => selectPrimaryOffer(id, offer.id))}
                        >
                          {offer.id === item.primaryOfferId ? 'Principale' : 'Choisir'}
                        </Button>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => runAction(() => markOutOfStock(id))} disabled={busy}>Mettre en rupture</Button>
              <Button variant="ghost" onClick={() => runAction(() => resetStock(id))} disabled={busy}>Réactiver</Button>
            </div>
          </Panel>

          <Panel>
            <h2 className="mb-3 font-heading text-2xl text-white/90">Compatibilité</h2>
            <p className="font-body text-sm text-white/50">
              Disponible à Madagascar :{' '}
              <span className={item.availableInMadagascar ? 'text-emerald-300' : 'text-red-300'}>
                {item.availableInMadagascar ? 'oui' : 'non'}
              </span>
            </p>
            <p className="mt-2 font-body text-xs text-white/35">
              Pays exclus : {(item.countryExclusions ?? []).length === 0 ? 'aucun' : item.countryExclusions.join(', ')}
            </p>
            <p className="mt-2 font-body text-xs text-white/35">
              Vérification Madagascar : {item.madagascarVerification ?? '—'}
            </p>
          </Panel>
        </div>
      </div>

      <Modal
        open={sourceOpen}
        title="Changer le produit source"
        onClose={() => setSourceOpen(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setSourceOpen(false)}>Annuler</Button>
            <Button onClick={submitSourceChange} disabled={saving || !selectedSource}>
              {saving ? 'Changement…' : 'Changer le produit source'}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="font-body text-sm text-white/50">
            La fiche garde son identifiant, sa famille et son slug. Les offres seront remplacées
            par celles du nouveau produit et la meilleure offre active sera sélectionnée.
          </p>
          <Field label="Recherche de produits Kinguin">
            <Input
              value={sourceQuery}
              onChange={(event) => searchSourceCandidates(event.target.value)}
              placeholder="Nom du produit…"
            />
          </Field>
          <Field label="Produit source">
            <Select value={selectedSource} onChange={(event) => setSelectedSource(event.target.value)}>
              <option value="">Choisir…</option>
              {sourceCandidates.map((candidate) => (
                <option key={candidate.id} value={candidate.id}>
                  {candidate.name} · {candidate.regionLimitations} · {candidate.offersCount} offre(s)
                </option>
              ))}
            </Select>
          </Field>
          {sourceCandidates.length === 0 && (
            <p className="font-body text-sm text-white/40">Aucun produit candidat trouvé.</p>
          )}
        </div>
      </Modal>
    </div>
  )
}
