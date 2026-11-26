import { useCallback, useEffect, useState } from 'react'
import { ExternalLink, RefreshCw, ShieldCheck } from 'lucide-react'
import {
  bulkUpdateSupplierProducts,
  getSupplierProducts,
  updateSupplierProduct,
} from '../../services/admin'
import {
  Badge,
  Button,
  EmptyState,
  Loading,
  PageHeader,
  Panel,
  Table,
  Td,
  Th,
} from '../../components/admin/AdminUI'

export default function MadagascarAlertsPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getSupplierProducts({
        madagascarVerification: 'TO_VERIFY',
        excludeIgnored: 1,
        limit: 100,
      })
      setItems(data.items ?? [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function verify(item) {
    setBusyId(item.id)
    try {
      await updateSupplierProduct(item.id, { madagascarVerification: 'VERIFIED' })
      await load()
    } catch (error) {
      window.alert(error.response?.data?.message ?? 'Vérification impossible.')
    } finally {
      setBusyId(null)
    }
  }

  async function ignore(item) {
    setBusyId(item.id)
    try {
      await bulkUpdateSupplierProducts([item.id], 'IGNORED')
      await load()
    } catch (error) {
      window.alert(error.response?.data?.message ?? 'Action impossible.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div>
      <PageHeader
        title="À vérifier Madagascar"
        subtitle="Produits sans exclusion MG explicite, mais avec une région non globale. Vérifie l’activation chez Kinguin."
        actions={<Button variant="secondary" onClick={load}><RefreshCw size={16} /> Rafraîchir</Button>}
      />

      {loading ? (
        <Loading label="Chargement des alertes…" />
      ) : items.length === 0 ? (
        <EmptyState title="Aucun produit à vérifier" description="Tous les produits sont marqués comme sûrs ou vérifiés." />
      ) : (
        <Panel className="p-0">
          <Table>
            <thead className="bg-slate-50">
              <tr>
                <Th>Produit</Th>
                <Th>Région brute</Th>
                <Th>Exclusions</Th>
                <Th>Kinguin</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {items.map((item) => (
                <tr key={item.id}>
                  <Td>
                    <div className="flex items-center gap-3">
                      <img src={item.imageUrl} alt="" className="h-10 w-10 rounded object-cover" />
                      <div>
                        <p className="font-semibold text-slate-900">{item.name}</p>
                        <p className="font-body text-xs text-slate-500">#{item.id} · {item.platform}</p>
                      </div>
                    </div>
                  </Td>
                  <Td>
                    <p>{item.regionLimitations || '—'}</p>
                    <p className="font-body text-xs text-slate-400">ID {item.regionId}</p>
                  </Td>
                  <Td>
                    <Badge tone="warning">Aucune exclusion MG</Badge>
                  </Td>
                  <Td>
                    {item.kinguinId ? (
                      <a
                        href={`https://www.kinguin.net/category/${item.kinguinId}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-blue-600 hover:underline"
                      >
                        Ouvrir <ExternalLink size={13} />
                      </a>
                    ) : (
                      '—'
                    )}
                  </Td>
                  <Td>
                    <div className="flex flex-wrap gap-2">
                      <Button variant="secondary" disabled={busyId === item.id} onClick={() => verify(item)}>
                        <ShieldCheck size={15} />
                        Vérifié
                      </Button>
                      <Button variant="outline" disabled={busyId === item.id} onClick={() => ignore(item)}>
                        Ignorer
                      </Button>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Panel>
      )}
    </div>
  )
}
