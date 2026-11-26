import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, ExternalLink, RefreshCw, Search } from 'lucide-react'
import { previewSupplierProductSteam, searchSteamApps } from '../../services/admin'
import { Badge, Button, Field, Input } from './AdminUI'

function parseAppId(value) {
  const text = String(value ?? '').trim()
  if (!text) return null

  const urlMatch = text.match(/\/app\/(\d+)/i)
  if (urlMatch) return Number(urlMatch[1])

  return /^\d+$/.test(text) ? Number(text) : null
}

function candidateLabel(preview) {
  return preview?.candidates?.[0]?.name
    ?? (preview?.steamAppId ? `Page Steam #${preview.steamAppId}` : null)
}

export default function SteamPagePicker({
  productId,
  defaultQuery = '',
  initialAppId = null,
  locale = 'fr',
  onChange,
}) {
  const [query, setQuery] = useState(defaultQuery)
  const [manualId, setManualId] = useState('')
  const [results, setResults] = useState([])
  const [selectedAppId, setSelectedAppId] = useState(
    initialAppId != null && initialAppId !== '' ? Number(initialAppId) : null
  )
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState('')

  const onChangeRef = useRef(onChange)
  const previewRequestRef = useRef(0)

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  const loadPreview = useCallback(async (appId = null) => {
    if (!productId) return null

    const requestId = ++previewRequestRef.current
    setLoading(true)
    setError('')

    try {
      const params = { locale, persist: false }
      if (appId) params.steamAppId = appId

      const data = await previewSupplierProductSteam(productId, params)

      // Ignore a slow automatic preview when the administrator already
      // selected another page in the meantime.
      if (requestId !== previewRequestRef.current) {
        return null
      }

      setPreview(data)

      // Keep the search results intact when previewing a manually selected
      // candidate: the preview only returns the selected app as a candidate.
      if (appId == null && data?.candidates?.length) {
        setResults(data.candidates)
      }

      const hasContent = Boolean(data?.content?.html)
      const shouldSelect = appId != null || data?.status === 'matched'

      if (hasContent && shouldSelect && data?.steamAppId) {
        setSelectedAppId(data.steamAppId)
        onChangeRef.current?.(data.steamAppId, data)
      } else {
        setSelectedAppId(null)
        onChangeRef.current?.(null, data)
      }

      return data
    } catch (exception) {
      if (requestId === previewRequestRef.current) {
        setError(exception.response?.data?.message ?? 'Steam est indisponible pour le moment.')
      }

      return null
    } finally {
      if (requestId === previewRequestRef.current) {
        setLoading(false)
      }
    }
  }, [locale, productId])

  useEffect(() => {
    if (!productId) return

    loadPreview(initialAppId != null && initialAppId !== '' ? Number(initialAppId) : null)
  }, [initialAppId, loadPreview, productId])

  async function runSearch() {
    const term = query.trim()
    if (!term) return

    setSearching(true)
    setError('')

    try {
      const data = await searchSteamApps({
        q: term,
        title: defaultQuery || term,
        locale,
        limit: 10,
      })
      setResults(data.items ?? [])
    } catch (exception) {
      setError(exception.response?.data?.message ?? 'Recherche Steam impossible.')
    } finally {
      setSearching(false)
    }
  }

  async function selectCandidate(candidate) {
    setQuery(candidate.name ?? query)
    await loadPreview(candidate.appId)
  }

  async function applyManualId() {
    const appId = parseAppId(manualId)
    if (!appId) {
      setError('Colle une URL Steam ou un app ID valide.')
      return
    }

    setManualId('')
    await loadPreview(appId)
  }

  async function useAutomatic() {
    setSelectedAppId(null)
    setPreview(null)
    await loadPreview(null)
  }

  const hasContent = Boolean(preview?.content?.html)
  const previewTitle = hasContent ? candidateLabel(preview) : null

  if (!productId) {
    return (
      <p className="font-body text-sm text-slate-500">
        Aucun produit source : impossible de rechercher une page Steam.
      </p>
    )
  }

  return (
    <div className="space-y-3">
      <p className="font-body text-sm text-slate-500">
        Recherche la page Steam équivalente, même si cette fiche n’est pas une fiche Steam.
        Laisse la sélection vide pour conserver la détection automatique.
      </p>

      <Field
        label="Rechercher sur Steam"
        hint="La recherche est lancée manuellement pour éviter de surcharger l’API Steam."
      >
        <div className="flex gap-2">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                runSearch()
              }
            }}
            placeholder="Grand Theft Auto V Enhanced"
          />
          <Button variant="outline" onClick={runSearch} disabled={searching || loading}>
            <Search size={16} />
            {searching ? 'Recherche…' : 'Rechercher'}
          </Button>
        </div>
      </Field>

      <Field
        label="Coller une URL ou un app ID Steam"
        hint="Exemple : https://store.steampowered.com/app/3240220 ou 3240220."
      >
        <div className="flex gap-2">
          <Input
            value={manualId}
            onChange={(event) => setManualId(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                applyManualId()
              }
            }}
            placeholder="https://store.steampowered.com/app/…"
          />
          <Button variant="outline" onClick={applyManualId} disabled={loading || !manualId.trim()}>
            Utiliser
          </Button>
        </div>
      </Field>

      {results.length > 0 && (
        <div>
          <div className="mb-1 flex items-center justify-between gap-2">
            <p className="font-body text-xs font-semibold uppercase tracking-wide text-slate-500">
              Résultats Steam
            </p>
            <span className="font-body text-xs text-slate-400">{results.length} résultat(s)</span>
          </div>
          <div className="max-h-56 overflow-y-auto rounded-control ring-1 ring-slate-200">
            {results.map((result) => {
              const selected = Number(selectedAppId) === Number(result.appId)

              return (
                <button
                  key={result.appId}
                  type="button"
                  onClick={() => selectCandidate(result)}
                  disabled={loading}
                  className={`flex w-full items-center gap-3 border-b border-slate-100 px-3 py-2 text-left transition-colors last:border-b-0 ${
                    selected ? 'bg-blue-50' : 'bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-body text-sm font-medium text-slate-900">{result.name}</p>
                    <p className="font-body text-xs text-slate-500">App Steam #{result.appId}</p>
                  </div>
                  {result.score != null && (
                    <Badge tone={Number(result.score) >= 90 ? 'success' : 'neutral'}>
                      {Math.round(Number(result.score))}%
                    </Badge>
                  )}
                  {selected && <Check size={16} className="shrink-0 text-blue-600" />}
                </button>
              )
            })}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="ghost" onClick={useAutomatic} disabled={loading}>
          <RefreshCw size={16} />
          Détection automatique
        </Button>
        <span className="font-body text-xs text-slate-400">
          {selectedAppId ? `Page sélectionnée : #${selectedAppId}` : 'Aucune page forcée'}
        </span>
      </div>

      {loading ? (
        <p className="py-4 text-center font-body text-sm text-slate-500">Interrogation de Steam…</p>
      ) : preview ? (
        <div className="rounded-control border border-slate-200 bg-slate-50 p-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-body text-sm font-semibold text-slate-900">
                {previewTitle ?? (
                  preview.status === 'not_found'
                    ? 'Aucune page Steam trouvée automatiquement'
                    : 'Page Steam sans description'
                )}
              </p>
              <p className="mt-0.5 font-body text-xs text-slate-500">
                {hasContent
                  ? `Description ${preview.content?.locale === 'en' ? 'anglaise' : 'française'} · ${preview.content?.textLength ?? 0} caractères`
                  : preview.status === 'not_found'
                    ? 'Lance une recherche ou colle une URL Steam.'
                    : 'Aucune description exploitable sur cette page.'}
              </p>
            </div>
            <Badge tone={selectedAppId ? 'success' : hasContent ? 'warning' : 'danger'}>
              {selectedAppId ? 'Sélectionnée' : hasContent ? 'Automatique' : 'Introuvable'}
            </Badge>
          </div>

          {hasContent && preview.content?.shortDescription && (
            <p className="mt-2 line-clamp-3 font-body text-sm text-slate-600">
              {preview.content.shortDescription}
            </p>
          )}

          {hasContent && (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {preview.steamAppId && <Badge tone="info">App #{preview.steamAppId}</Badge>}
              <Badge>{preview.content?.screenshots?.length ?? 0} capture(s)</Badge>
              {preview.content?.edition?.title && (
                <Badge tone="accent">Édition : {preview.content.edition.title}</Badge>
              )}
              {preview.steamAppId && (
                <a
                  href={`https://store.steampowered.com/app/${preview.steamAppId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-body text-xs text-blue-600 hover:underline"
                >
                  Ouvrir la page Steam <ExternalLink size={12} />
                </a>
              )}
            </div>
          )}
        </div>
      ) : null}

      {error && (
        <p className="rounded-control border border-red-200 bg-red-50 px-3 py-2 font-body text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
