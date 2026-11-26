import { cn } from '../../lib/cn'
import { Card } from './ui/card'
import ImageCard from './ImageCard'
import ScreenshotsCard from './ScreenshotsCard'

/**
 * Image editor shared by the catalog creation modal and the catalog item page.
 * `value` is a flat object with the five image slots stored on CatalogItem.
 *
 * The four covers live in a single compact card so they do not take the whole
 * form; screenshots keep their own gallery card.
 */
export default function CatalogImagesEditor({
  value,
  onChange,
  className,
  screenshotHint,
}) {
  const read = (key) => value?.[key] ?? ''
  const write = (key) => (next) => onChange?.(key, next)

  return (
    <div className={cn('space-y-3', className)}>
      <Card>
        <div className="border-b border-admin-border px-4 py-3">
          <p className="font-body text-sm font-semibold text-admin-foreground">Covers</p>
          <p className="mt-0.5 font-body text-xs text-slate-400">
            Aperçus réduits. Chaque visuel accepte un lien ou un fichier importé.
          </p>
        </div>

        <div className="grid gap-3 p-4 sm:grid-cols-2">
          <ImageCard
            compact
            title="Cover principal"
            hint="Visuel fournisseur par défaut."
            value={read('imageUrl')}
            onChange={write('imageUrl')}
            aspect="wide"
          />
          <ImageCard
            compact
            title="Portrait"
            hint="Affiche verticale 2:3."
            value={read('coverPortraitUrl')}
            onChange={write('coverPortraitUrl')}
            aspect="portrait"
          />
          <ImageCard
            compact
            title="Cover paysage"
            hint="Bannière 16:9."
            value={read('coverLandscapeUrl')}
            onChange={write('coverLandscapeUrl')}
            aspect="landscape"
          />
          <ImageCard
            compact
            title="Cover carré"
            hint="Visuel 1:1."
            value={read('coverSquareUrl')}
            onChange={write('coverSquareUrl')}
            aspect="square"
          />
        </div>
      </Card>

      <ScreenshotsCard
        value={value?.screenshots ?? []}
        onChange={write('screenshots')}
        hint={screenshotHint}
      />
    </div>
  )
}
