import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, Plus, RefreshCw, Search } from 'lucide-react'
import { getCatalogFamilies, getCatalogItems, getPlatforms } from '../../services/admin'
import {
  Badge,
  Button,
  EmptyState,
  Field,
  Input,
  Loading,
  PageHeader,
  Pagination,
  Panel,
  Select,
  Table,
  Td,
  Th,
} from '../../components/admin/AdminUI'

const STATUSES = ['DRAFT', 'PUBLISHED', 'ARCHIVED']

function formatPrice(value) {
  return value == null ? '—' : `${Number(value).toLocaleString('fr-MG')} Ar`
}

function statusTone(status) {
  return { PUBLISHED: 'success', DRAFT: 'warning', ARCHIVED: 'danger' }[status] ?? 'neutral'
}

export default function CatalogPage() {
  const navigate = useNavigate()
  const [filters, setFilters] = useState({ q: '', status: '', platform: '', familyId: '' })
  const [page, setPage] = useState(1)
  const [data, setData] = useState({ items: [], totalItems: 0, pageSize: 30 })
  const [platforms, setPlatforms] = useState([])
  const [families, setFamilies] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { ...filters, page, limit: 30 }
      Object.keys(params).forEach((key) => params[key] === '' && delete params[key])
      setData(await getCatalogItems(params))
    } finally {
      setLoading(false)
    }
  }, [filters, page])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    getPlatforms()
      .then((platformsData) => setPlatforms(platformsData.items ?? []))
      .catch(() => {})
    getCatalogFamilies({ limit: 100 })
      .then((data) => setFamilies(data.items ?? []))
      .catch(() => {})
  }, [])

  function updateFilter(key, value) {
    setPage(1)
    setFilters((current) => ({ ...current, [key]: value }))
  }

  return (
    <div>
      <PageHeader
        title="Fiches catalogue"
        subtitle="Fiches vendables publiées sur le storefront, rattachées à une famille de jeu."
        actions={
          <>
            <Button variant="secondary" onClick={load}>
              <RefreshCw size={16} />
              Rafraîchir
            </Button>
            <Button onClick={() => navigate('/admin/supplier-products')}>
              <Plus size={16} />
              Nouvelle fiche
            </Button>
          </>
        }
      />

      <Panel className="mb-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <Field label="Recherche">
            <div className="relative">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input value={filters.q} onChange={(event) => updateFilter('q', event.target.value)} className="pl-9" placeholder="Nom ou slug…" />
            </div>
          </Field>
          <Field label="Statut">
            <Select value={filters.status} onChange={(event) => updateFilter('status', event.target.value)}>
              <option value="">Tous</option>
              {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
            </Select>
          </Field>
          <Field label="Plateforme">
            <Select value={filters.platform} onChange={(event) => updateFilter('platform', event.target.value)}>
              <option value="">Toutes</option>
              {platforms.map((platform) => <option key={platform.code} value={platform.code}>{platform.label}</option>)}
            </Select>
          </Field>
          <Field label="Famille">
            <Select value={filters.familyId} onChange={(event) => updateFilter('familyId', event.target.value)}>
              <option value="">Toutes</option>
              {families.map((family) => (
                <option key={family.id} value={family.id}>{family.name}</option>
              ))}
            </Select>
          </Field>
        </div>
      </Panel>

      {loading ? (
        <Loading label="Chargement du catalogue…" />
      ) : data.items.length === 0 ? (
        <EmptyState
          title="Catalogue vide"
          description="Crée une fiche depuis l’inbox fournisseur pour commencer."
          action={<Button onClick={() => navigate('/admin/supplier-products')}>Ouvrir l’inbox</Button>}
        />
      ) : (
        <Panel className="p-0">
          <Table>
            <thead className="bg-slate-50">
              <tr>
                <Th>Fiche</Th>
                <Th>Famille</Th>
                <Th>Plateforme</Th>
                <Th>Région</Th>
                <Th>Classement</Th>
                <Th>Prix</Th>
                <Th>Offres</Th>
                <Th>Statut</Th>
                <Th />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.items.map((item) => (
                <tr key={item.id} className="cursor-pointer transition-colors hover:bg-slate-50" onClick={() => navigate(`/admin/catalog/${item.id}`)}>
                  <Td>
                    <div className="flex items-center gap-3">
                      <img src={item.imageUrl} alt="" className="h-11 w-11 rounded object-cover ring-1 ring-slate-200" />
                      <div className="min-w-0">
                        <p className="max-w-md truncate font-semibold text-slate-900">{item.name}</p>
                        <p className="font-body text-xs text-slate-500">
                          #{item.id} · {item.variantKey}
                          {item.isBase ? ' · base' : ''}
                        </p>
                      </div>
                    </div>
                  </Td>
                  <Td>
                    {item.familyId ? (
                      <Link
                        to={`/admin/families/${item.familyId}`}
                        onClick={(event) => event.stopPropagation()}
                        className="font-body text-sm text-blue-600 hover:underline"
                      >
                        {item.familyName}
                      </Link>
                    ) : '—'}
                  </Td>
                  <Td>{item.platform?.label ?? '—'}</Td>
                  <Td>{item.region?.label ?? '—'}</Td>
                  <Td>
                    <div className="flex flex-wrap gap-1">
                      <Badge>{item.contentType}</Badge>
                      <Badge tone="accent">{item.deliveryType}</Badge>
                      {(item.editionName || item.edition) && <Badge>{item.editionName || item.edition}</Badge>}
                      {item.isBase && <Badge tone="success">Base</Badge>}
                    </div>
                  </Td>
                  <Td>{formatPrice(item.price)}</Td>
                  <Td>{item.offerCount}</Td>
                  <Td><Badge tone={statusTone(item.status)}>{item.status}</Badge></Td>
                  <Td>
                    <Link to={`/admin/catalog/${item.id}`} onClick={(event) => event.stopPropagation()}>
                      <Button variant="ghost"><Eye size={15} /></Button>
                    </Link>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Panel>
      )}

      <Pagination page={page} pageSize={data.pageSize ?? 30} totalItems={data.totalItems ?? 0} onPageChange={setPage} />
    </div>
  )
}
