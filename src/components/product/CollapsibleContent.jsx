import { useEffect, useId, useMemo, useRef, useState } from 'react'
import Button from '../ui/Button'
import { cn } from '../../lib/cn'
import descriptionStyles from './descriptionStyles'

const COLLAPSED_HEIGHT = 224
const AUTOPLAY_ATTRIBUTE = /\sautoplay(?:=(?:"[^"]*"|'[^']*'|[^\s>]+))?/gi

/** Removes `autoplay` from <video> tags — playback is controlled by React. */
function stripVideoAutoplay(html) {
  return html.replace(/<video\b[^>]*>/gi, (tag) => tag.replace(AUTOPLAY_ATTRIBUTE, ''))
}

/**
 * Collapsed HTML/plain-text block with a bottom fade and a full-width
 * "Voir plus" strip that casts a shadow upward onto the faded text.
 * Shared by the game description and the edition block.
 */
function CollapsibleContent({
  html = null,
  plainText = null,
  collapsedHeight = COLLAPSED_HEIGHT,
}) {
  const [expanded, setExpanded] = useState(false)
  const [canExpand, setCanExpand] = useState(false)
  const contentRef = useRef(null)
  const contentId = useId()

  const content = html || plainText || ''
  const safeHtml = useMemo(
    () => (html ? stripVideoAutoplay(html) : null),
    [html]
  )

  useEffect(() => {
    setExpanded(false)
  }, [content])

  useEffect(() => {
    const element = contentRef.current

    if (!element || !content) {
      setCanExpand(false)
      return
    }

    const update = () => {
      setCanExpand(element.scrollHeight > collapsedHeight + 1)
    }

    update()

    const observer = new ResizeObserver(update)
    observer.observe(element)

    return () => observer.disconnect()
  }, [content, collapsedHeight])

  useEffect(() => {
    const element = contentRef.current
    if (!element) return

    element.querySelectorAll('video').forEach((video) => {
      if (expanded) {
        video.play()?.catch(() => {})
      } else {
        video.pause()
      }
    })
  }, [expanded, safeHtml])

  if (!content) return null

  return (
    <>
      <div
        className={cn('relative overflow-hidden', !expanded && 'transition-[max-height] duration-300 ease-material')}
        style={{ maxHeight: expanded ? undefined : collapsedHeight }}
      >
        <div
          ref={contentRef}
          id={contentId}
          className={descriptionStyles}
        >
          {html ? (
            <div dangerouslySetInnerHTML={{ __html: safeHtml }} />
          ) : (
            <p className="whitespace-pre-line">{plainText}</p>
          )}
        </div>

        {!expanded && canExpand && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-tertiary-550 via-tertiary-550/80 to-transparent"
          />
        )}
      </div>

      {/* Clip box for the strip's shadow: `-my-6` + `py-6` adds vertical
          headroom (so the upward shadow and the focus ring stay visible)
          without changing layout, while overflow-hidden cuts the shadow's
          left/right bleed. pointer-events-none keeps the overlap from
          blocking the text above. */}
      {canExpand && (
        <div className="pointer-events-none -my-6 overflow-hidden py-6">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            shape="none"
            aria-expanded={expanded}
            aria-controls={contentId}
            onClick={() => setExpanded((value) => !value)}
            className={cn(
              'collapse-strip-wash pointer-events-auto relative z-10 h-9 w-full px-0 text-xs font-semibold uppercase tracking-wider text-white hover:bg-white/[0.03]',
              !expanded && 'shadow-up'
            )}
          >
            {expanded ? 'Voir moins' : 'Voir plus'}
          </Button>
        </div>
      )}
    </>
  )
}

export default CollapsibleContent
