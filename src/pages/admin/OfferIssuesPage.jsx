import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { RefreshCw } from 'lucide-react'
import {
  getOfferIssues,
  markOutOfStock,
  selectCheapestOffer,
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

function formatPrice(value) {
  return value == null ? '—' : `${Number(value).toLocaleString('fr-MG')} Ar`
}

export default function OfferIssuesPage() {
  const navigate = useNavigate()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getOfferIssues()
      setItems(data.items ?? [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function action(item, type) {
    setBusyId(item.id)
    try {
      if (type === 'cheapest') {
        await selectCheapestOffer(item.id)
      } else {
        await markOutOfStock(item.id)
      }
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
        title="Offres à traiter"
        subtitle="Fiches publiées dont l’offre principale n’est plus disponible."
        actions={<Button variant="secondary" onClick={load}><RefreshCw size={16} /> Rafraîchir</Button>}
      />

      {loading ? (
        <Loading />
      ) : items.length === 0 ? (
        <EmptyState title="Tout est à jour" description="Aucune offre principale indisponible." />
      ) : (
        <Panel className="p-0">
          <Table>
            <thead className="bg-slate-50">
              <tr>
                <Th>Fiche</Th>
                <Th>Région</Th>
                <Th>Prix</Th>
                <Th>Offre principale</Th>
                <Th>État</Th>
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
                        <p className="font-body text-xs text-slate-500">#{item.id} · {item.contentType}</p>
                      </div>
                    </div>
                  </Td>
                  <Td>{item.regionCode}</Td>
                  <Td>{formatPrice(item.price)}</Td>
                  <Td>{item.primaryOfferId ? `#${item.primaryOfferId}` : 'Aucune'}</Td>
                  <Td><Badge tone="danger">{item.inStock ? 'Incohérent' : 'Rupture'}</Badge></Td>
                  <Td>
                    <div className="flex flex-wrap gap-2">
                      <Button variant="secondary" disabled={busyId === item.id} onClick={() => action(item, 'cheapest')}>
                        Offre la moins chère
                      </Button>
                      <Button variant="outline" disabled={busyId === item.id} onClick={() => action(item, 'out')}>
                        Mettre en rupture
                      </Button>
                      <Button variant="ghost" onClick={() => navigate(`/admin/catalog/${item.id}`)}>
                        Ouvrir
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
