import { useEffect, useId, useRef, useState } from 'react'
import { ImagePlus, Loader2, Trash2, Upload } from 'lucide-react'
import { cn } from '../../lib/cn'
import { Button, Input } from './AdminUI'
import { Card } from './ui/card'
import { isValidImageUrl, useImageUpload } from './useImageUpload'

const ASPECTS = {
  wide: 'aspect-[4/3]',
  portrait: 'aspect-[2/3]',
  landscape: 'aspect-video',
  square: 'aspect-square',
}

/** Small preview caps used when several covers share the same card. */
const COMPACT_WIDTHS = {
  wide: 'max-w-[176px]',
  portrait: 'max-w-[104px]',
  landscape: 'max-w-[176px]',
  square: 'max-w-[112px]',
}

/**
 * One editable image slot (cover, portrait, landscape…).
 * Shows the preview when a URL exists and a dashed placeholder otherwise.
 * Both a link field and a file import are always available.
 *
 * `compact` renders a lighter slot without its own outer card, used when the
 * four covers are grouped in a single "Covers" card.
 */
export default function ImageCard({
  title,
  hint,
  value = '',
  onChange,
  aspect = 'landscape',
  className,
  compact = false,
  emptyLabel = 'Collez un lien ou importez une image.',
}) {
  const [draft, setDraft] = useState(value)
  const [urlError, setUrlError] = useState('')
  const [uploaded, setUploaded] = useState(false)
  const fileInputRef = useRef(null)
  const fileInputId = useId()
  const { uploading, error, upload } = useImageUpload()

  // Keep the link field in sync when the form is reset / reloaded.
  useEffect(() => {
    setDraft(value)
    setUrlError('')
    setUploaded(false)
  }, [value])

  function applyUrl() {
    const next = draft.trim()

    if (next === '') {
      setUrlError('Collez un lien avant de valider.')
      return
    }

    if (!isValidImageUrl(next)) {
      setUrlError('Le lien doit commencer par http:// ou https://.')
      return
    }

    setUrlError('')
    setUploaded(false)
    onChange?.(next)
  }

  async function handleFile(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    const url = await upload(file)
    if (!url) return

    setDraft(url)
    setUrlError('')
    setUploaded(true)
    onChange?.(url)
  }

  function clear() {
    setDraft('')
    setUrlError('')
    setUploaded(false)
    onChange?.('')
  }

  const aspectClass = ASPECTS[aspect] ?? ASPECTS.landscape
  const compactWidth = compact ? COMPACT_WIDTHS[aspect] ?? COMPACT_WIDTHS.landscape : ''
  const message = urlError || error

  const content = (
    <>
      <div
        className={cn(
          'flex items-start justify-between gap-2',
          compact ? 'mb-2' : 'border-b border-admin-border px-4 py-3'
        )}
      >
        <div className="min-w-0">
          <p className={cn('font-body font-semibold text-admin-foreground', compact ? 'text-xs' : 'text-sm')}>
            {title}
          </p>
          {hint && (
            <p className={cn('mt-0.5 font-body text-slate-400', compact ? 'text-[11px]' : 'text-xs')}>
              {hint}
            </p>
          )}
        </div>
        {value && (
          <Button
            type="button"
            variant="ghost"
            size={compact ? 'icon' : 'default'}
            onClick={clear}
            aria-label={`Retirer ${title}`}
            title="Retirer l’image"
            className={compact ? 'h-8 w-8 shrink-0' : undefined}
          >
            <Trash2 size={compact ? 14 : 15} />
          </Button>
        )}
      </div>

      <div className={cn('flex flex-1 flex-col gap-3', compact ? 'gap-2' : 'p-4')}>
        {value ? (
          <div
            className={cn(
              'overflow-hidden rounded-control bg-slate-100 ring-1 ring-slate-200',
              aspectClass,
              compactWidth,
              compact && 'mx-auto w-full'
            )}
          >
            <img src={value} alt={title} loading="lazy" className="h-full w-full object-cover" />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              'flex w-full flex-col items-center justify-center gap-2 rounded-control border border-dashed border-slate-300 bg-slate-50 px-3 text-center transition-colors hover:border-secondary hover:bg-slate-100',
              aspectClass,
              compactWidth,
              compact && 'mx-auto'
            )}
          >
            <ImagePlus size={compact ? 18 : 22} className="text-slate-400" />
            <span className={cn('font-body text-slate-500', compact ? 'text-[11px]' : 'text-xs')}>
              {emptyLabel}
            </span>
            {!compact && <span className="font-body text-[11px] text-slate-400">Cliquez pour importer un fichier</span>}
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
                applyUrl()
              }
            }}
            placeholder="https://…"
            aria-label={`Lien de l’image ${title}`}
            className={cn('min-w-0', compact && 'h-8 text-xs')}
          />
          <Button type="button" variant="secondary" size={compact ? 'sm' : 'default'} onClick={applyUrl}>
            OK
          </Button>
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
            size={compact ? 'sm' : 'default'}
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading
              ? <Loader2 size={15} className="animate-spin" />
              : <Upload size={15} />}
            {uploading ? 'Import…' : compact ? 'Importer' : 'Importer une image'}
          </Button>
          {uploaded && <span className="font-body text-[11px] text-emerald-600">Image importée</span>}
        </div>

        {message && <p className="font-body text-xs text-red-600">{message}</p>}
      </div>
    </>
  )

  if (compact) {
    return (
      <div className={cn('rounded-control border border-admin-border bg-admin-card p-3', className)}>
        {content}
      </div>
    )
  }

  return (
    <Card className={cn('flex flex-col', className)}>
      {content}
    </Card>
  )
}
