import { useCallback, useEffect, useMemo, useState } from 'react'
import { Copy, ExternalLink, KeyRound, RefreshCw, Search, ShoppingCart } from 'lucide-react'
import {
  createKinguinOrder,
  getKinguinOrder,
  getKinguinOrderMeta,
  getKinguinOrders,
  refreshKinguinOrder,
  revealKinguinOrderKeys,
  searchKinguinProducts,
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
  Pagination,
  Panel,
  Select,
  Table,
  Td,
  Th,
} from '../../components/admin/AdminUI'

const STATUS_TONE = {
  COMPLETED: 'success',
  PROCESSING: 'warning',
  PENDING: 'info',
  FAILED: 'danger',
  CANCELED: 'neutral',
  REFUNDED: 'accent',
}

const STATUS_LABEL = {
  COMPLETED: 'Clé reçue',
  PROCESSING: 'En attente',
  PENDING: 'Brouillon',
  FAILED: 'Échec',
  CANCELED: 'Annulée',
  REFUNDED: 'Remboursée',
}

const EMPTY_BUY_FORM = { productId: '', offerId: '', qty: '1', name: '', price: null }

function formatEur(value) {
  if (value === null || value === undefined) return '—'
  return `${Number(value).toFixed(2)} €`
}

function formatDate(value) {
  if (!value) return '—'
  return new Date(value).toLocaleString('fr-FR')
}

function balanceLabel(meta) {
  if (!meta) return '…'
  if (meta.balanceError) return 'indisponible'
  const balance = meta.balance ?? {}
  const amount = balance.total ?? balance.available ?? balance.balance ?? balance.amount ?? null
  const currency = balance.currency ?? 'EUR'
  if (amount === null) return '—'
  return `${Number(amount).toFixed(2)} ${currency}`
}

export default function KinguinOrdersPage() {
  const [meta, setMeta] = useState(null)
  const [environment, setEnvironment] = useState('')
  const [orders, setOrders] = useState({ items: [], totalItems: 0, pageSize: 30, page: 1 })
  const [ordersError, setOrdersError] = useState(null)
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  const [searchTerm, setSearchTerm] = useState('')
  const [searching, setSearching] = useState(false)
  const [products, setProducts] = useState([])
  const [productsError, setProductsError] = useState(null)

  const [buyForm, setBuyForm] = useState(EMPTY_BUY_FORM)
  const [offers, setOffers] = useState([])
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [buyError, setBuyError] = useState(null)

  const [detail, setDetail] = useState(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [keys, setKeys] = useState([])
  const [keysError, setKeysError] = useState(null)
  const [copied, setCopied] = useState(null)

  const isProd = environment === 'prod'

  /* ---------------------------------------------------------------- *
   * Bootstrap: default environment comes from the server config.
   * ---------------------------------------------------------------- */
  useEffect(() => {
    let cancelled = false

    getKinguinOrderMeta()
      .then((result) => {
        if (cancelled) return
        setMeta(result)
        setEnvironment(result.environment ?? result.defaultEnvironment ?? 'sandbox')
      })
      .catch(() => {
        if (cancelled) return
        setMeta({ balanceError: 'API indisponible' })
        setEnvironment('sandbox')
      })

    return () => {
      cancelled = true
    }
  }, [])

  const loadMeta = useCallback(async (target) => {
    try {
      setMeta(await getKinguinOrderMeta(target))
    } catch {
      setMeta((current) => ({ ...(current ?? {}), balanceError: 'API indisponible' }))
    }
  }, [])

  const loadOrders = useCallback(async () => {
    if (!environment) return

    setLoading(true)
    setOrdersError(null)
    try {
      const params = { page, limit: 30, environment }
      if (statusFilter) params.status = statusFilter
      setOrders(await getKinguinOrders(params))
    } catch (error) {
      setOrders({ items: [], totalItems: 0, pageSize: 30, page: 1 })
      setOrdersError(
        error.response?.data?.message
          ?? 'Impossible de charger les commandes. Vérifie que le backend est démarré et que les routes sont à jour.'
      )
    } finally {
      setLoading(false)
    }
  }, [environment, page, statusFilter])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  function changeEnvironment(next) {
    if (next === environment) return

    setEnvironment(next)
    setPage(1)
    setProducts([])
    setProductsError(null)
    setSearchTerm('')
    setBuyForm(EMPTY_BUY_FORM)
    setOffers([])
    setBuyError(null)
    loadMeta(next)
  }

  const filteredProducts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    if (!term) return products
    return products.filter((product) => String(product.name ?? '').toLowerCase().includes(term))
  }, [products, searchTerm])

  async function searchProducts() {
    setSearching(true)
    setProductsError(null)
    try {
      const result = await searchKinguinProducts({ limit: 20, environment })
      setProducts(result.items ?? [])
      if (result.error) setProductsError(result.error)
    } catch (error) {
      setProductsError(error.response?.data?.error ?? 'Recherche impossible.')
      setProducts([])
    } finally {
      setSearching(false)
    }
  }

  function chooseProduct(product) {
    const textOffers = (product.offers ?? []).filter((offer) => Number(offer.textQty ?? 0) > 0)
    setOffers(textOffers)
    setBuyForm({
      productId: product.productId ?? '',
      offerId: '',
      qty: '1',
      name: product.name ?? '',
      price: product.price ?? null,
    })
    setBuyError(null)
  }

  async function openConfirm() {
    const productId = buyForm.productId.trim()
    if (productId === '') return

    setBusy(true)
    setBuyError(null)
    try {
      // Always re-check the live price right before the confirmation so a
      // production purchase never shows a stale amount.
      const result = await searchKinguinProducts({ productId, environment, limit: 1 })
      const product = (result.items ?? [])[0]
      if (!product) {
        setBuyError('Produit introuvable ou hors stock dans cet environnement.')
        return
      }

      const textOffers = (product.offers ?? []).filter((offer) => Number(offer.textQty ?? 0) > 0)
      setOffers(textOffers)

      let price = product.price ?? null
      if (buyForm.offerId) {
        const offer = textOffers.find((candidate) => candidate.offerId === buyForm.offerId)
        if (offer) price = offer.price
      }

      setBuyForm((current) => ({ ...current, name: product.name ?? current.name, price }))
      setConfirmOpen(true)
    } catch (error) {
      setBuyError(error.response?.data?.error ?? 'Impossible de vérifier le produit chez Kinguin.')
    } finally {
      setBusy(false)
    }
  }

  async function openDetail(order) {
    try {
      const result = await getKinguinOrder(order.id)
      setDetail(result.order)
      setKeys([])
      setKeysError(null)
      setDetailOpen(true)
    } catch {
      window.alert('Impossible de charger la commande.')
    }
  }

  async function refreshOrder(order) {
    setBusy(true)
    try {
      const result = await refreshKinguinOrder(order.id)
      setOrders((current) => ({
        ...current,
        items: current.items.map((item) => (item.id === result.order.id ? result.order : item)),
      }))
      if (detail?.id === result.order.id) setDetail(result.order)
    } catch (error) {
      window.alert(error.response?.data?.message ?? 'Rafraîchissement impossible.')
    } finally {
      setBusy(false)
    }
  }

  async function revealKeys(order) {
    setKeysError(null)
    try {
      const result = await revealKinguinOrderKeys(order.id)
      setKeys(result.keys ?? [])
    } catch (error) {
      setKeysError(error.response?.data?.message ?? 'Impossible d’afficher la clé.')
    }
  }

  async function copyKey(serial, id) {
    try {
      await navigator.clipboard.writeText(serial)
      setCopied(id)
      window.setTimeout(() => setCopied(null), 1500)
    } catch {
      window.alert('Copie impossible : sélectionnez la clé manuellement.')
    }
  }

  async function submitPurchase() {
    setBusy(true)
    setBuyError(null)
    try {
      const payload = {
        productId: buyForm.productId.trim(),
        qty: Number(buyForm.qty) || 1,
        environment,
      }
      if (buyForm.offerId.trim()) payload.offerId = buyForm.offerId.trim()

      const result = await createKinguinOrder(payload)
      setConfirmOpen(false)
      await loadOrders()
      await loadMeta(environment)

      if (result.order) {
        setDetail(result.order)
        setKeys([])
        setKeysError(null)
        setDetailOpen(true)
      }
    } catch (error) {
      const data = error.response?.data ?? {}
      setBuyError(data.message ?? data.error ?? 'Achat impossible.')
      if (data.order) {
        setDetail(data.order)
        setConfirmOpen(false)
        setDetailOpen(true)
        await loadOrders()
      }
    } finally {
      setBusy(false)
    }
  }

  const total = buyForm.price !== null ? Number(buyForm.price) * (Number(buyForm.qty) || 1) : null

  return (
    <div>
      <PageHeader
        title="Commandes Kinguin"
        subtitle="Achète une clé depuis le solde Kinguin, stocke-la chiffrée et livre-la manuellement au client."
        actions={
          <>
            <Select
              aria-label="Environnement Kinguin"
              className="w-40"
              value={environment || 'sandbox'}
              onChange={(event) => changeEnvironment(event.target.value)}
            >
              <option value="sandbox">Sandbox</option>
              <option value="prod">Production</option>
            </Select>
            <Badge tone={isProd ? 'danger' : 'info'}>{isProd ? 'PROD' : 'SANDBOX'}</Badge>
            <Badge tone={meta?.balanceError ? 'danger' : 'success'}>
              Solde : {balanceLabel(meta)}
            </Badge>
            <Button variant="secondary" onClick={() => { loadMeta(environment); loadOrders(); }}>
              <RefreshCw size={16} />
              Rafraîchir
            </Button>
          </>
        }
      />

      {isProd ? (
        <Panel className="mb-4 border border-red-200 bg-red-50">
          <p className="font-body text-sm text-red-700">
            <strong>Production</strong> : chaque achat débite réellement le solde Kinguin et la clé
            devient immédiatement « claimed ». Vérifie le produit, l’offre et le prix dans la
            confirmation avant de valider.
          </p>
        </Panel>
      ) : (
        <Panel className="mb-4 border border-blue-200 bg-blue-50">
          <p className="font-body text-sm text-blue-700">
            Environnement <strong>sandbox</strong> : les commandes n’utilisent pas d’argent réel.
            Sélectionne <strong>Production</strong> en haut à droite pour acheter de vraies clés.
          </p>
        </Panel>
      )}

      <Panel className="mb-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-body text-lg font-semibold tracking-tight text-slate-900">Acheter chez Kinguin</h2>
            <p className="mt-1 font-body text-sm text-slate-500">
              Le prix est revérifié au moment de la confirmation.
            </p>
          </div>
          <Button variant="secondary" onClick={searchProducts} disabled={searching}>
            <Search size={16} />
            {searching ? 'Recherche…' : 'Lister les produits in-stock'}
          </Button>
        </div>

        {productsError && (
          <p className="mt-3 rounded-control bg-red-50 px-3 py-2 font-body text-sm text-red-700">
            {productsError}
          </p>
        )}

        {products.length > 0 && (
          <div className="mt-4">
            <Field label="Filtrer par nom">
              <Input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="ex. Elden Ring…"
              />
            </Field>

            <div className="mt-3 max-h-64 overflow-y-auto rounded-control ring-1 ring-slate-200">
              <table className="min-w-full divide-y divide-slate-200 font-body text-sm">
                <thead className="sticky top-0 bg-slate-50">
                  <tr>
                    <Th>Produit</Th>
                    <Th>Prix</Th>
                    <Th>Clés texte</Th>
                    <Th />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredProducts.map((product) => (
                    <tr key={product.productId} className="hover:bg-slate-50">
                      <Td>
                        <div className="max-w-md">
                          <p className="truncate text-slate-900">{product.name}</p>
                          <p className="font-mono text-[11px] text-slate-500">{product.productId}</p>
                        </div>
                      </Td>
                      <Td>{formatEur(product.price)}</Td>
                      <Td>{product.textQty ?? 0}</Td>
                      <Td>
                        <Button
                          variant="outline"
                          onClick={() => chooseProduct(product)}
                          disabled={Number(product.textQty ?? 0) < 1}
                        >
                          Choisir
                        </Button>
                      </Td>
                    </tr>
                  ))}
                  {filteredProducts.length === 0 && (
                    <tr>
                      <Td className="text-slate-500">Aucun produit pour ce filtre.</Td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <Field label="productId Kinguin" className="md:col-span-2">
            <Input
              value={buyForm.productId}
              onChange={(event) => {
                setBuyForm({ ...buyForm, productId: event.target.value, name: '', price: null })
                setOffers([])
              }}
              placeholder="ex. 5c9b5f6b2539a4e8f172916a"
              className="font-mono"
            />
          </Field>

          <Field label="Offre">
            {offers.length > 0 ? (
              <Select
                value={buyForm.offerId}
                onChange={(event) => {
                  const offerId = event.target.value
                  const offer = offers.find((candidate) => candidate.offerId === offerId)
                  setBuyForm((current) => ({
                    ...current,
                    offerId,
                    price: offer ? offer.price : current.price,
                  }))
                }}
              >
                <option value="">Moins chère (auto)</option>
                {offers.map((offer) => (
                  <option key={offer.offerId} value={offer.offerId}>
                    {formatEur(offer.price)} · {offer.textQty} clés
                  </option>
                ))}
              </Select>
            ) : (
              <Input
                value={buyForm.offerId}
                onChange={(event) => setBuyForm({ ...buyForm, offerId: event.target.value })}
                placeholder="offre la moins chère"
                className="font-mono"
              />
            )}
          </Field>

          <Field label="Quantité">
            <Select value={buyForm.qty} onChange={(event) => setBuyForm({ ...buyForm, qty: event.target.value })}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((qty) => (
                <option key={qty} value={qty}>{qty}</option>
              ))}
            </Select>
          </Field>
        </div>

        {(buyForm.name || buyForm.price !== null) && (
          <div className="mt-2 flex flex-wrap items-center gap-3 font-body text-sm text-slate-600">
            {buyForm.name && <span className="text-slate-900">{buyForm.name}</span>}
            {buyForm.price !== null && (
              <span>
                Prix unitaire : <strong className="text-blue-600">{formatEur(buyForm.price)}</strong>
                {total !== null && <> · Total : <strong className="text-blue-600">{formatEur(total)}</strong></>}
              </span>
            )}
            {buyForm.offerId && <span className="font-mono text-[11px] text-slate-500">{buyForm.offerId}</span>}
          </div>
        )}

        {buyError && (
          <p className="mt-3 rounded-control bg-red-50 px-3 py-2 font-body text-sm text-red-700">
            {buyError}
          </p>
        )}

        <div className="mt-4 flex justify-end">
          <Button
            variant={isProd ? 'danger' : 'primary'}
            onClick={openConfirm}
            disabled={buyForm.productId.trim() === '' || busy}
          >
            <ShoppingCart size={16} />
            Acheter la clé
          </Button>
        </div>
      </Panel>

      <Panel className="mb-4 p-4">
        <div className="flex flex-wrap items-end gap-3">
          <Field label="Statut" className="w-48">
            <Select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }}>
              <option value="">Tous</option>
              {Object.keys(STATUS_LABEL).map((status) => (
                <option key={status} value={status}>{STATUS_LABEL[status]}</option>
              ))}
            </Select>
          </Field>
          <p className="pb-2 font-body text-xs text-slate-500">
            Commandes de l’environnement sélectionné uniquement.
          </p>
        </div>
      </Panel>

      {ordersError && (
        <Panel className="mb-4 border border-red-200 bg-red-50">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-body text-sm text-red-700">{ordersError}</p>
            <Button variant="secondary" onClick={loadOrders}>Réessayer</Button>
          </div>
        </Panel>
      )}

      {loading ? (
        <Loading label="Chargement des commandes…" />
      ) : orders.items.length === 0 ? (
        <EmptyState
          title="Aucune commande"
          description={
            ordersError
              ? 'Les commandes n’ont pas pu être chargées.'
              : `Aucune commande pour l’environnement ${environment || 'courant'}.`
          }
        />
      ) : (
        <>
          <Panel className="p-0">
            <Table>
              <thead className="bg-slate-50">
                <tr>
                  <Th>Référence</Th>
                  <Th>Produit</Th>
                  <Th>Qté</Th>
                  <Th>Prix</Th>
                  <Th>Statut</Th>
                  <Th>Clés</Th>
                  <Th>Env.</Th>
                  <Th>Créée</Th>
                  <Th />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {orders.items.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50">
                    <Td>
                      <p className="font-mono text-xs text-slate-900">{order.reference}</p>
                      {order.supplierOrderId && (
                        <p className="font-mono text-[11px] text-slate-400">K: {order.supplierOrderId}</p>
                      )}
                    </Td>
                    <Td>
                      <p className="max-w-sm truncate text-slate-900">{order.productName}</p>
                      {order.errorKind && (
                        <p className="text-[11px] text-red-700">{order.errorKind}{order.errorReason ? ` / ${order.errorReason}` : ''}</p>
                      )}
                    </Td>
                    <Td>{order.qty}</Td>
                    <Td>{formatEur(order.paymentPriceEur ?? order.unitPriceEur)}</Td>
                    <Td>
                      <Badge tone={STATUS_TONE[order.status] ?? 'neutral'}>
                        {STATUS_LABEL[order.status] ?? order.status}
                      </Badge>
                    </Td>
                    <Td>{order.keyCount}</Td>
                    <Td className="text-xs uppercase text-slate-500">{order.environment}</Td>
                    <Td className="whitespace-nowrap text-xs text-slate-500">{formatDate(order.createdAt)}</Td>
                    <Td>
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" onClick={() => openDetail(order)}>Détails</Button>
                        {!['COMPLETED', 'FAILED', 'CANCELED', 'REFUNDED'].includes(order.status) && (
                          <Button variant="ghost" onClick={() => refreshOrder(order)} disabled={busy}>
                            <RefreshCw size={14} />
                          </Button>
                        )}
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Panel>

          <Pagination
            page={orders.page ?? page}
            pageSize={orders.pageSize ?? 30}
            totalItems={orders.totalItems ?? 0}
            onPageChange={setPage}
          />
        </>
      )}

      <Modal
        open={confirmOpen}
        title="Confirmer l’achat Kinguin"
        onClose={() => setConfirmOpen(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmOpen(false)}>Annuler</Button>
            <Button variant={isProd ? 'danger' : 'primary'} onClick={submitPurchase} disabled={busy}>
              {busy ? 'Achat en cours…' : (isProd ? 'Débiter le solde réel et acheter' : 'Débiter le solde sandbox et acheter')}
            </Button>
          </>
        }
      >
        <div className="space-y-3 font-body text-sm text-slate-800">
          <div className="flex items-center gap-2">
            <span>Environnement :</span>
            <Badge tone={isProd ? 'danger' : 'info'}>{isProd ? 'PRODUCTION' : 'SANDBOX'}</Badge>
          </div>
          <p>produit : <span className="text-slate-900">{buyForm.name || buyForm.productId}</span></p>
          <p className="font-mono text-xs text-slate-500">{buyForm.productId}</p>
          {buyForm.offerId && <p>offre : <span className="font-mono text-slate-900">{buyForm.offerId}</span></p>}
          <p>quantité : <strong>{buyForm.qty}</strong></p>
          <p>prix unitaire : <strong className="text-blue-600">{formatEur(buyForm.price)}</strong></p>
          <p>total : <strong className="text-blue-600">{formatEur(total)}</strong></p>

          {isProd ? (
            <p className="rounded-control bg-red-50 px-3 py-2 text-red-700">
              Le solde Kinguin sera réellement débité. La clé sera téléchargée immédiatement et ne
              pourra plus être retournée à Kinguin.
            </p>
          ) : (
            <p className="rounded-control bg-blue-50 px-3 py-2 text-blue-700">
              Sandbox : aucun argent réel ne sera débité.
            </p>
          )}

          {buyError && (
            <p className="rounded-control bg-red-50 px-3 py-2 text-red-700">{buyError}</p>
          )}
        </div>
      </Modal>

      <Modal
        open={detailOpen}
        title={detail?.reference ? `Commande ${detail.reference}` : 'Commande'}
        onClose={() => setDetailOpen(false)}
        footer={
          <Button variant="secondary" onClick={() => setDetailOpen(false)}>Fermer</Button>
        }
      >
        {detail && (
          <div className="space-y-4 font-body text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div><span className="text-slate-500">Produit</span><p className="text-slate-900">{detail.productName}</p></div>
              <div><span className="text-slate-500">Statut</span><p><Badge tone={STATUS_TONE[detail.status] ?? 'neutral'}>{STATUS_LABEL[detail.status] ?? detail.status}</Badge></p></div>
              <div><span className="text-slate-500">Kinguin order</span><p className="font-mono text-xs text-slate-900">{detail.supplierOrderId ?? '—'}</p></div>
              <div><span className="text-slate-500">productId</span><p className="font-mono text-xs text-slate-900">{detail.productId}</p></div>
              {detail.offerId && <div><span className="text-slate-500">offerId</span><p className="font-mono text-xs text-slate-900">{detail.offerId}</p></div>}
              <div><span className="text-slate-500">Quantité</span><p>{detail.qty}</p></div>
              <div><span className="text-slate-500">Débité</span><p>{formatEur(detail.paymentPriceEur)}</p></div>
              <div><span className="text-slate-500">Environnement</span><p className="uppercase">{detail.environment}</p></div>
              <div><span className="text-slate-500">Créée</span><p>{formatDate(detail.createdAt)}</p></div>
            </div>

            {detail.errorDetail && (
              <p className="rounded-control bg-red-50 px-3 py-2 text-red-700">
                {detail.errorKind && <strong>{detail.errorKind} </strong>}
                {detail.errorDetail}
              </p>
            )}

            <div className="rounded-control bg-slate-50 p-4 ring-1 ring-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 font-body text-base font-semibold tracking-tight text-slate-900">
                  <KeyRound size={18} />
                  Clés ({detail.keyCount})
                </h3>
                <div className="flex gap-2">
                  {!['COMPLETED', 'FAILED', 'CANCELED', 'REFUNDED'].includes(detail.status) && (
                    <Button variant="secondary" onClick={() => refreshOrder(detail)} disabled={busy}>
                      <RefreshCw size={14} />
                      Actualiser
                    </Button>
                  )}
                  <Button
                    onClick={() => revealKeys(detail)}
                    disabled={detail.keyCount === 0}
                  >
                    Afficher la clé
                  </Button>
                </div>
              </div>

              {detail.keyCount === 0 && (
                <p className="mt-3 text-slate-500">
                  Aucune clé téléchargée. Kinguin peut prendre quelques minutes ; actualise la commande.
                </p>
              )}

              {keysError && (
                <p className="mt-3 rounded-control bg-red-50 px-3 py-2 text-red-700">{keysError}</p>
              )}

              {keys.map((key, index) => (
                <div key={key.id ?? index} className="mt-3 flex flex-wrap items-center gap-2 rounded-control bg-slate-100 px-3 py-2">
                  <span className="text-slate-500">{key.type}</span>
                  <code className="flex-1 break-all font-mono text-sm text-blue-600">{key.serial}</code>
                  <Button variant="ghost" onClick={() => copyKey(key.serial, key.id ?? index)}>
                    <Copy size={14} />
                    {copied === (key.id ?? index) ? 'Copié' : 'Copier'}
                  </Button>
                </div>
              ))}

              <p className="mt-3 text-xs text-slate-500">
                Une clé est « réclamée » au premier téléchargement : elle ne peut plus être retournée à Kinguin.
                Copie-la puis livre-la au client.
              </p>
            </div>

            {detail.supplierOrderId && (
              <a
                className="inline-flex items-center gap-1 text-xs text-blue-700 hover:underline"
                href={`https://${detail.environment === 'prod' ? 'www' : 'sandbox'}.kinguin.net/`}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink size={12} />
                Ouvrir le portail Kinguin
              </a>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
