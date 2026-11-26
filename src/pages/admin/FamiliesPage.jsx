import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, Plus, RefreshCw, Search } from 'lucide-react'
import { getCatalogFamilies, getPlatforms } from '../../services/admin'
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

function formatPrice(value) {
  return value == null ? '—' : `${Number(value).toLocaleString('fr-MG')} Ar`
}

export default function FamiliesPage() {
  const navigate = useNavigate()
  const [filters, setFilters] = useState({ q: '', platform: '' })
  const [page, setPage] = useState(1)
  const [data, setData] = useState({ items: [], totalItems: 0, pageSize: 30 })
  const [platforms, setPlatforms] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { ...filters, page, limit: 30 }
      Object.keys(params).forEach((key) => params[key] === '' && delete params[key])
      setData(await getCatalogFamilies(params))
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
  }, [])

  function updateFilter(key, value) {
    setPage(1)
    setFilters((current) => ({ ...current, [key]: value }))
  }

  return (
    <div>
      <PageHeader
        title="Familles de jeux"
        subtitle="Regroupe les éditions, DLC et bundles d'un même jeu par plateforme."
        actions={
          <>
            <Button variant="secondary" onClick={load}>
              <RefreshCw size={16} />
              Rafraîchir
            </Button>
            <Button onClick={() => navigate('/admin/families/new')}>
              <Plus size={16} />
              Nouvelle famille
            </Button>
          </>
        }
      />

      <Panel className="mb-4">
        <div className="grid gap-3 md:grid-cols-3">
          <Field label="Recherche" className="md:col-span-2">
            <div className="relative">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                value={filters.q}
                onChange={(event) => updateFilter('q', event.target.value)}
                className="pl-9"
                placeholder="Nom ou slug de la famille…"
              />
            </div>
          </Field>
          <Field label="Plateforme">
            <Select value={filters.platform} onChange={(event) => updateFilter('platform', event.target.value)}>
              <option value="">Toutes</option>
              {platforms.map((platform) => (
                <option key={platform.code} value={platform.code}>{platform.label}</option>
              ))}
            </Select>
          </Field>
        </div>
      </Panel>

      {loading ? (
        <Loading label="Chargement des familles…" />
      ) : data.items.length === 0 ? (
        <EmptyState
          title="Aucune famille"
          description="Crée une famille avant d'y rattacher des fiches catalogue."
          action={<Button onClick={() => navigate('/admin/families/new')}>Créer une famille</Button>}
        />
      ) : (
        <Panel className="p-0">
          <Table>
            <thead className="bg-slate-50">
              <tr>
                <Th>Famille</Th>
                <Th>Plateforme</Th>
                <Th>Fiches</Th>
                <Th>Éditions</Th>
                <Th>DLC</Th>
                <Th>Prix min.</Th>
                <Th />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.items.map((family) => (
                <tr
                  key={family.id}
                  className="cursor-pointer transition-colors hover:bg-slate-50"
                  onClick={() => navigate(`/admin/families/${family.id}`)}
                >
                  <Td>
                    <div className="min-w-0">
                      <p className="max-w-md truncate font-semibold text-slate-900">{family.name}</p>
                      <p className="font-body text-xs text-slate-500">#{family.id} · {family.slug}</p>
                    </div>
                  </Td>
                  <Td>
                    <Badge tone="info">{family.platform?.label ?? family.platformCode ?? '—'}</Badge>
                  </Td>
                  <Td>{family.itemCount ?? 0}</Td>
                  <Td>{family.editionCount ?? 0}</Td>
                  <Td>{family.dlcCount ?? 0}</Td>
                  <Td>{formatPrice(family.minPrice)}</Td>
                  <Td>
                    <Link to={`/admin/families/${family.id}`} onClick={(event) => event.stopPropagation()}>
                      <Button variant="ghost"><Eye size={15} /></Button>
                    </Link>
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
    </div>
  )
}
