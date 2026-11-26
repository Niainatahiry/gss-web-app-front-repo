import { useId, useRef, useState } from 'react'
import { ImagePlus, Loader2, Upload, X } from 'lucide-react'
import { cn } from '../../lib/cn'
import { Badge, Button, Input } from './AdminUI'
import { Card } from './ui/card'
import { isValidImageUrl, useImageUpload } from './useImageUpload'

/**
 * Screenshot gallery slot: one card holding an ordered list of image URLs.
 * New captures are appended through a link or a file import; each tile can be
 * removed individually.
 */
export default function ScreenshotsCard({
  value = [],
  onChange,
  className,
  hint = 'Laissez vide pour importer automatiquement depuis le produit source ou Steam.',
}) {
  const items = Array.isArray(value) ? value : []
  const [draft, setDraft] = useState('')
  const [urlError, setUrlError] = useState('')
  const [uploaded, setUploaded] = useState(false)
  const fileInputRef = useRef(null)
  const fileInputId = useId()
  const { uploading, error, upload } = useImageUpload()

  function append(url) {
    onChange?.([...items, url])
  }

  function addUrl() {
    const next = draft.trim()

    if (next === '') {
      setUrlError('Collez un lien avant d’ajouter la capture.')
      return
    }

    if (!isValidImageUrl(next)) {
      setUrlError('Le lien doit commencer par http:// ou https://.')
      return
    }

    setUrlError('')
    setDraft('')
    setUploaded(false)
    append(next)
  }

  async function handleFile(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    const url = await upload(file)
    if (!url) return

    setUrlError('')
    setUploaded(true)
    append(url)
  }

  function remove(index) {
    onChange?.(items.filter((_, itemIndex) => itemIndex !== index))
  }

  const message = urlError || error

  return (
    <Card className={cn('flex flex-col', className)}>
      <div className="flex items-start justify-between gap-2 border-b border-admin-border px-4 py-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-body text-sm font-semibold text-admin-foreground">Captures d’écran</p>
            <Badge tone={items.length > 0 ? 'accent' : 'neutral'}>{items.length}</Badge>
          </div>
          {hint && <p className="mt-0.5 font-body text-xs text-slate-400">{hint}</p>}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        {items.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((url, index) => (
              <div
                key={`${url}-${index}`}
                className="group relative aspect-video overflow-hidden rounded-control bg-slate-100 ring-1 ring-slate-200"
              >
                <img src={url} alt={`Capture d’écran ${index + 1}`} loading="lazy" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => remove(index)}
                  aria-label={`Retirer la capture ${index + 1}`}
                  title="Retirer cette capture"
                  className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-slate-900/70 text-white opacity-0 transition-opacity hover:bg-red-600 focus-visible:opacity-100 group-hover:opacity-100"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex w-full flex-col items-center justify-center gap-2 rounded-control border border-dashed border-slate-300 bg-slate-50 px-3 py-8 text-center transition-colors hover:border-secondary hover:bg-slate-100"
          >
            <ImagePlus size={22} className="text-slate-400" />
            <span className="font-body text-xs text-slate-500">Collez un lien ou importez des captures.</span>
            <span className="font-body text-[11px] text-slate-400">Cliquez pour importer un fichier</span>
          </button>
        )}

        <div className="flex gap-2">
          <Input
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value)
              setUrlError('')
              setUploaded(false)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                addUrl()
              }
            }}
            placeholder="https://…"
            aria-label="Lien de la capture d’écran"
            className="min-w-0"
          />
          <Button type="button" variant="secondary" onClick={addUrl}>Ajouter</Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            id={fileInputId}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFile}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading
              ? <Loader2 size={15} className="animate-spin" />
              : <Upload size={15} />}
            {uploading ? 'Import…' : 'Importer une capture'}
          </Button>
          {uploaded && <span className="font-body text-[11px] text-emerald-600">Capture importée</span>}
        </div>

        {message && <p className="font-body text-xs text-red-600">{message}</p>}
      </div>
    </Card>
  )
}
