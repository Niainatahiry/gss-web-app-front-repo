import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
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
 * Collapsed HTML/plain-text block with a bottom fade and a borderless
 * "Voir plus" toggle. Shared by the game description and the edition block.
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
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-tertiary-550 via-tertiary-550/80 to-transparent"
          />
        )}
      </div>

      {canExpand && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-expanded={expanded}
          aria-controls={contentId}
          onClick={() => setExpanded((value) => !value)}
          className="mt-1 h-auto px-0 text-sm text-white hover:bg-transparent hover:text-white/70"
        >
          {expanded ? 'Voir moins' : 'Voir plus'}
          <ChevronDown
            size={16}
            className={cn(
              'transition-transform duration-200 ease-material',
              expanded && 'rotate-180'
            )}
          />
        </Button>
      )}
    </>
  )
}

export default CollapsibleContent
