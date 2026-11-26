import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronDown, ChevronUp, GitMerge, Link2, Pencil, RefreshCw, Trash2 } from 'lucide-react'
import {
  createCatalogFamily,
  deleteCatalogFamily,
  getCatalogFamily,
  getCatalogFamilies,
  getCatalogItems,
  getPlatforms,
  mergeCatalogFamilies,
  reorderCatalogFamilyItems,
  updateCatalogFamily,
  updateCatalogItem,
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
  Panel,
  Select,
  Table,
  Td,
  Th,
} from '../../components/admin/AdminUI'

function formatPrice(value) {
  return value == null ? '—' : `${Number(value).toLocaleString('fr-MG')} Ar`
}

function itemTypeLabel(item) {
  if (item.contentType === 'GAME') return item.editionName ?? item.edition ?? 'Jeu'
  return item.contentType
}

function typeTone(item) {
  if (item.contentType === 'GAME') return 'accent'
  if (item.contentType === 'DLC' || item.contentType === 'SEASON_PASS') return 'info'
  if (item.contentType === 'BUNDLE') return 'warning'
  return 'neutral'
}

export default function FamilyPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isNew = !id

  const [family, setFamily] = useState(null)
  const [platforms, setPlatforms] = useState([])
  const [form, setForm] = useState({ name: '', platformCode: '', slug: '' })
  const [loading, setLoading] = useState(!isNew)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [ordering, setOrdering] = useState(false)
  const [editing, setEditing] = useState(false)
  const [attachOpen, setAttachOpen] = useState(false)
  const [mergeOpen, setMergeOpen] = useState(false)
  const [candidates, setCandidates] = useState([])
  const [families, setFamilies] = useState([])
  const [candidateQuery, setCandidateQuery] = useState('')
  const [selectedCandidate, setSelectedCandidate] = useState('')
  const [mergeSource, setMergeSource] = useState('')

  const load = useCallback(async () => {
    if (isNew) return
    setLoading(true)
    setError(null)
    try {
      const data = await getCatalogFamily(id)
      setFamily(data)
      setForm({
        name: data.name ?? '',
        platformCode: data.platformCode ?? '',
        slug: data.slug ?? '',
      })
    } catch {
      setError('Cette famille est introuvable.')
    } finally {
      setLoading(false)
    }
  }, [id, isNew])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    getPlatforms()
      .then((data) => setPlatforms(data.items ?? []))
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!family) return
    getCatalogItems({ platform: family.platformCode, limit: 100 })
      .then((data) => setCandidates(data.items ?? []))
      .catch(() => {})
    getCatalogFamilies({ platform: family.platformCode, limit: 100 })
      .then((data) => setFamilies(data.items ?? []))
      .catch(() => {})
  }, [family])

  const visibleCandidates = useMemo(() => {
    const query = candidateQuery.trim().toLowerCase()
    return candidates
      .filter((candidate) => Number(candidate.familyId) !== Number(family?.id))
      .filter((candidate) => !query || (candidate.name ?? '').toLowerCase().includes(query))
  }, [candidates, candidateQuery, family?.id])

  const mergeTargets = useMemo(
    () => families.filter((candidate) => Number(candidate.id) !== Number(family?.id)),
    [families, family?.id]
  )

  async function createFamily() {
    setSaving(true)
    try {
      const created = await createCatalogFamily({
        name: form.name,
        platformCode: form.platformCode,
        slug: form.slug || null,
      })
      navigate(`/admin/families/${created.id}`)
    } catch (error) {
      window.alert(error.response?.data?.message ?? 'Création impossible.')
    } finally {
      setSaving(false)
    }
  }

  async function saveFamily() {
    setSaving(true)
    try {
      const updated = await updateCatalogFamily(id, {
        name: form.name,
        slug: form.slug || null,
      })
      setFamily(updated)
      setEditing(false)
    } catch (error) {
      window.alert(error.response?.data?.message ?? 'Enregistrement impossible.')
    } finally {
      setSaving(false)
    }
  }

  async function removeFamily() {
    if (!window.confirm('Supprimer cette famille ? Elle doit être vide.')) return
    setSaving(true)
    try {
      await deleteCatalogFamily(id)
      navigate('/admin/families')
    } catch (error) {
      window.alert(error.response?.data?.message ?? 'Suppression impossible.')
    } finally {
      setSaving(false)
    }
  }

  async function attachItem() {
    if (!selectedCandidate) return
    setSaving(true)
    try {
      await updateCatalogItem(selectedCandidate, { familyId: Number(id) })
      setAttachOpen(false)
      setSelectedCandidate('')
      await load()
    } catch (error) {
      window.alert(error.response?.data?.message ?? 'Rattachement impossible.')
    } finally {
      setSaving(false)
    }
  }

  async function mergeFamily() {
    if (!mergeSource) return
    setSaving(true)
    try {
      await mergeCatalogFamilies(id, Number(mergeSource))
      setMergeOpen(false)
      setMergeSource('')
      await load()
    } catch (error) {
      window.alert(error.response?.data?.message ?? 'Fusion impossible.')
    } finally {
      setSaving(false)
    }
  }

  async function moveItem(index, direction) {
    const items = family?.items ?? []
    const target = index + direction

    if (ordering || target < 0 || target >= items.length) return

    const next = [...items]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)

    setFamily((current) => ({ ...current, items: next }))
    setOrdering(true)

    try {
      const updated = await reorderCatalogFamilyItems(family.id, next.map((item) => item.id))
      setFamily(updated)
    } catch (error) {
      window.alert(error.response?.data?.message ?? 'Réordonnancement impossible.')
      await load()
    } finally {
      setOrdering(false)
    }
  }

  if (isNew) {
    return (
      <div>
        <PageHeader
          title="Nouvelle famille"
          subtitle="Crée d'abord la famille, puis rattache-lui des fiches catalogue."
          actions={
            <Link to="/admin/families">
              <Button variant="ghost"><ArrowLeft size={16} /> Familles</Button>
            </Link>
          }
        />
        <Panel className="max-w-2xl">
          <div className="grid gap-4">
            <Field label="Nom de la famille">
              <Input
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Assassin's Creed Shadows"
              />
            </Field>
            <Field label="Plateforme">
              <Select
                value={form.platformCode}
                onChange={(event) => setForm({ ...form, platformCode: event.target.value })}
              >
                <option value="">Choisir…</option>
                {platforms.map((platform) => (
                  <option key={platform.code} value={platform.code}>{platform.label}</option>
                ))}
              </Select>
            </Field>
            <Field label="Slug" hint="Généré automatiquement si vide.">
              <Input
                value={form.slug}
                onChange={(event) => setForm({ ...form, slug: event.target.value })}
                placeholder="assassins-creed-shadows"
              />
            </Field>
            <div className="flex justify-end gap-2">
              <Link to="/admin/families"><Button variant="ghost">Annuler</Button></Link>
              <Button onClick={createFamily} disabled={saving || !form.name || !form.platformCode}>
                {saving ? 'Création…' : 'Créer la famille'}
              </Button>
            </div>
          </div>
        </Panel>
      </div>
    )
  }

  if (loading) return <Loading label="Chargement de la famille…" />
  if (error || !family) return <p className="py-16 text-center font-body text-slate-600">{error ?? 'Famille introuvable.'}</p>

  return (
    <div>
      <PageHeader
        title={family.name}
        subtitle={`${family.platform?.label ?? family.platformCode} · ${family.slug} · ${family.itemCount ?? 0} fiche(s)`}
        actions={
          <>
            <Link to="/admin/families">
              <Button variant="ghost"><ArrowLeft size={16} /> Familles</Button>
            </Link>
            <Button variant="secondary" onClick={load}><RefreshCw size={16} /> Rafraîchir</Button>
            <Link to={`/admin/supplier-products?family=${id}`}>
              <Button variant="secondary">Créer une fiche</Button>
            </Link>
            <Button variant="secondary" onClick={() => setEditing(true)}><Pencil size={16} /> Modifier</Button>
            <Button variant="secondary" onClick={() => setAttachOpen(true)}><Link2 size={16} /> Rattacher une fiche</Button>
            <Button variant="outline" onClick={() => setMergeOpen(true)}><GitMerge size={16} /> Fusionner</Button>
            <Button variant="danger" onClick={removeFamily} disabled={saving}><Trash2 size={16} /> Supprimer</Button>
          </>
        }
      />

      <Panel className="mb-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <p className="font-body text-xs uppercase tracking-wide text-slate-500">Plateforme</p>
            <p className="mt-1 font-body text-sm text-slate-900">{family.platform?.label ?? family.platformCode}</p>
          </div>
          <div>
            <p className="font-body text-xs uppercase tracking-wide text-slate-500">Slug</p>
            <p className="mt-1 font-body text-sm text-slate-900">{family.slug}</p>
          </div>
          <div>
            <p className="font-body text-xs uppercase tracking-wide text-slate-500">Fiche de base</p>
            <p className="mt-1 font-body text-sm text-slate-900">
              {family.baseItemId ? `#${family.baseItemId}` : 'Aucune'}
            </p>
          </div>
        </div>
      </Panel>

      <Panel className="p-0">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="font-body text-lg font-semibold tracking-tight text-slate-900">Membres de la famille</h2>
          <Button variant="secondary" onClick={() => setAttachOpen(true)}><Link2 size={16} /> Ajouter</Button>
        </div>

        {(family.items ?? []).length === 0 ? (
          <div className="p-5">
            <EmptyState
              title="Famille vide"
              description="Crée une fiche depuis l'inbox fournisseur ou rattache une fiche existante."
              action={<Button onClick={() => setAttachOpen(true)}>Rattacher une fiche existante</Button>}
            />
          </div>
        ) : (
          <Table>
            <thead className="bg-slate-50">
              <tr>
                <Th>Ordre</Th>
                <Th>Fiche</Th>
                <Th>Type</Th>
                <Th>Édition</Th>
                <Th>Région</Th>
                <Th>Prix</Th>
                <Th>Statut</Th>
                <Th />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {family.items.map((item, index) => (
                <tr key={item.id}>
                  <Td>
                    <div className="flex items-center gap-1">
                      <span className="w-5 text-center font-body text-xs text-slate-500">{index + 1}</span>
                      <Button
                        variant="ghost"
                        onClick={() => moveItem(index, -1)}
                        disabled={ordering || index === 0}
                        title="Monter"
                      >
                        <ChevronUp size={16} />
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => moveItem(index, 1)}
                        disabled={ordering || index === family.items.length - 1}
                        title="Descendre"
                      >
                        <ChevronDown size={16} />
                      </Button>
                    </div>
                  </Td>
                  <Td>
                    <div className="flex items-center gap-3">
                      <img src={item.imageUrl} alt="" className="h-10 w-10 rounded object-cover ring-1 ring-slate-200" />
                      <div className="min-w-0">
                        <p className="max-w-md truncate font-semibold text-slate-900">{item.name}</p>
                        <p className="font-body text-xs text-slate-500">
                          #{item.id} · {item.variantKey}
                          {item.isBase ? ' · fiche de base' : ''}
                        </p>
                      </div>
                    </div>
                  </Td>
                  <Td><Badge tone={typeTone(item)}>{itemTypeLabel(item)}</Badge></Td>
                  <Td>{item.editionName ?? item.edition ?? '—'}</Td>
                  <Td>{item.regionCode ?? '—'}</Td>
                  <Td>{formatPrice(item.price)}</Td>
                  <Td><Badge tone={item.status === 'PUBLISHED' ? 'success' : item.status === 'DRAFT' ? 'warning' : 'danger'}>{item.status}</Badge></Td>
                  <Td>
                    <Link to={`/admin/catalog/${item.id}`}>
                      <Button variant="ghost">Ouvrir</Button>
                    </Link>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Panel>

      <Modal
        open={editing}
        title="Modifier la famille"
        onClose={() => setEditing(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(false)}>Annuler</Button>
            <Button onClick={saveFamily} disabled={saving}>{saving ? 'Enregistrement…' : 'Enregistrer'}</Button>
          </>
        }
      >
        <div className="grid gap-3">
          <Field label="Nom">
            <Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          </Field>
          <Field
            label="Slug"
            hint={
              (family.items ?? []).some((item) => item.status === 'PUBLISHED')
                ? 'Le slug est verrouillé tant que la famille contient des fiches publiées.'
                : undefined
            }
          >
            <Input
              value={form.slug}
              onChange={(event) => setForm({ ...form, slug: event.target.value })}
              disabled={(family.items ?? []).some((item) => item.status === 'PUBLISHED')}
            />
          </Field>
          <Field label="Plateforme" hint="La plateforme est verrouillée dès que la famille contient des fiches.">
            <Input value={family.platform?.label ?? family.platformCode} disabled />
          </Field>
        </div>
      </Modal>

      <Modal
        open={attachOpen}
        title="Rattacher une fiche existante"
        onClose={() => setAttachOpen(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setAttachOpen(false)}>Annuler</Button>
            <Button onClick={attachItem} disabled={saving || !selectedCandidate}>
              {saving ? 'Rattachement…' : 'Rattacher'}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Recherche">
            <Input
              value={candidateQuery}
              onChange={(event) => setCandidateQuery(event.target.value)}
              placeholder="Nom de la fiche…"
            />
          </Field>
          <Field label="Fiche à rattacher">
            <Select value={selectedCandidate} onChange={(event) => setSelectedCandidate(event.target.value)}>
              <option value="">Choisir…</option>
              {visibleCandidates.map((candidate) => (
                <option key={candidate.id} value={candidate.id}>
                  {candidate.name} · {candidate.variantKey} · {candidate.regionCode ?? '—'}
                </option>
              ))}
            </Select>
          </Field>
          {visibleCandidates.length === 0 && (
            <p className="font-body text-sm text-slate-500">Aucune fiche disponible sur cette plateforme.</p>
          )}
        </div>
      </Modal>

      <Modal
        open={mergeOpen}
        title="Fusionner une famille"
        onClose={() => setMergeOpen(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setMergeOpen(false)}>Annuler</Button>
            <Button onClick={mergeFamily} disabled={saving || !mergeSource}>
              {saving ? 'Fusion…' : 'Fusionner'}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="font-body text-sm text-slate-500">
            Les fiches de la famille source seront déplacées dans cette famille, puis la source sera supprimée.
          </p>
          <Field label="Famille à fusionner">
            <Select value={mergeSource} onChange={(event) => setMergeSource(event.target.value)}>
              <option value="">Choisir…</option>
              {mergeTargets.map((candidate) => (
                <option key={candidate.id} value={candidate.id}>{candidate.name} (#{candidate.id})</option>
              ))}
            </Select>
          </Field>
        </div>
      </Modal>
    </div>
  )
}
