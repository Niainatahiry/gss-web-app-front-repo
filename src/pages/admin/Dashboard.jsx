import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertTriangle, ArrowRight, RefreshCw } from 'lucide-react'
import {
  getOfferIssues,
  getStats,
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
  StatCard,
} from '../../components/admin/AdminUI'

function formatPrice(value) {
  return value == null ? '—' : `${Number(value).toLocaleString('fr-MG')} Ar`
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [issues, setIssues] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [statsData, issuesData] = await Promise.all([getStats(), getOfferIssues()])
      setStats(statsData)
      setIssues(issuesData.items ?? [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function quickAction(item, action) {
    setBusyId(item.id)
    try {
      if (action === 'cheapest') {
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

  if (loading) return <Loading label="Chargement du dashboard…" />

  const supplier = stats?.supplierProducts ?? {}
  const catalog = stats?.catalog ?? {}
  const curation = supplier.curation ?? {}

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Vue d’ensemble de la curation et du catalogue publié."
        actions={
          <Button variant="secondary" onClick={load}>
            <RefreshCw size={16} />
            Rafraîchir
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Produits fournisseur" value={supplier.total ?? 0} hint={`${supplier.mapped ?? 0} rattachés au catalogue`} />
        <StatCard label="À traiter" value={curation.NEW ?? 0} hint={`${curation.IN_REVIEW ?? 0} en revue`} tone="warning" />
        <StatCard label="Fiches publiées" value={catalog.published ?? 0} hint={`${catalog.draft ?? 0} brouillons`} tone="accent" />
        <StatCard label="Offres à remplacer" value={catalog.offerIssues ?? 0} hint={`${catalog.archived ?? 0} archivées`} tone={catalog.offerIssues ? 'danger' : 'info'} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_0.6fr]">
        <Panel>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-2xl text-white/90">Offres principales à traiter</h2>
              <p className="font-body text-sm text-white/40">
                L’offre choisie n’est plus active ou n’a plus de stock.
              </p>
            </div>
            <Link to="/admin/offer-issues" className="font-body text-sm text-secondary-100 hover:underline">
              Tout voir
            </Link>
          </div>

          {issues.length === 0 ? (
            <EmptyState title="Aucune alerte" description="Toutes les fiches publiées ont une offre principale disponible." />
          ) : (
            <div className="space-y-2">
              {issues.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center gap-3 rounded-control bg-white/5 px-3 py-2.5"
                >
                  <img
                    src={item.imageUrl}
                    alt=""
                    className="h-10 w-10 rounded object-cover ring-1 ring-white/10"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-body text-sm font-semibold text-white/85">{item.name}</p>
                    <p className="font-body text-xs text-white/35">
                      {item.regionCode} · {item.deliveryType} · {formatPrice(item.price)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="secondary"
                      disabled={busyId === item.id}
                      onClick={() => quickAction(item, 'cheapest')}
                    >
                      Offre la moins chère
                    </Button>
                    <Button
                      variant="outline"
                      disabled={busyId === item.id}
                      onClick={() => quickAction(item, 'out')}
                    >
                      Rupture
                    </Button>
                    <Button variant="ghost" onClick={() => navigate(`/admin/catalog/${item.id}`)}>
                      Ouvrir
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <div className="space-y-6">
          <Panel>
            <h2 className="font-heading text-2xl text-white/90">Curation</h2>
            <div className="mt-4 space-y-2 font-body text-sm">
              {Object.entries(curation).map(([status, count]) => (
                <div key={status} className="flex items-center justify-between gap-3 rounded-control bg-white/5 px-3 py-2">
                  <span className="text-white/55">{status}</span>
                  <span className="font-semibold text-white/85">{count}</span>
                </div>
              ))}
              <Link
                to="/admin/madagascar"
                className="flex items-center justify-between gap-3 rounded-control bg-amber-500/10 px-3 py-2 text-amber-200 transition-colors hover:bg-amber-500/15"
              >
                <span>À vérifier Madagascar</span>
                <span className="font-semibold">{supplier.toVerifyMadagascar ?? 0}</span>
              </Link>
            </div>
          </Panel>

          <Panel>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-heading text-2xl text-white/90">Dernières publications</h2>
              <ArrowRight size={16} className="text-white/30" />
            </div>
            {(stats?.recentPublished ?? []).length === 0 ? (
              <p className="font-body text-sm text-white/40">Aucune fiche publiée pour l’instant.</p>
            ) : (
              <div className="space-y-2">
                {stats.recentPublished.map((item) => (
                  <Link
                    key={item.id}
                    to={`/admin/catalog/${item.id}`}
                    className="flex items-center gap-3 rounded-control px-2 py-1.5 transition-colors hover:bg-white/5"
                  >
                    <img src={item.imageUrl} alt="" className="h-8 w-8 rounded object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-body text-sm text-white/75">{item.name}</p>
                      <p className="font-body text-xs text-white/35">{formatPrice(item.price)}</p>
                    </div>
                    <Badge tone="success">Publié</Badge>
                  </Link>
                ))}
              </div>
            )}
          </Panel>

          <Panel className="flex items-start gap-3 border border-amber-500/20 bg-amber-500/5">
            <AlertTriangle className="mt-0.5 text-amber-300" size={18} />
            <p className="font-body text-sm text-white/55">
              Le storefront ne lit que les fiches <span className="text-white/80">PUBLISHED</span>. Les produits
              fournisseur restent internes jusqu’à leur curation.
            </p>
          </Panel>
        </div>
      </div>
    </div>
  )
}
