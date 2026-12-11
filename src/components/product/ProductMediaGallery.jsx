import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import IconButton from '../ui/IconButton'
import ImageWithSkeleton from '../ui/ImageWithSkeleton'
import { cn } from '../../lib/cn'

const SKELETON_THUMBNAILS = 5

/**
 * Kinguin advertises screenshot thumbnails through Cloudflare Image Resizing
 * (`/cdn-cgi/image/<options>/...`). That endpoint is not served by their bucket
 * and answers with an S3 `NoSuchKey` error, so we strip the prefix to point at
 * the original asset instead.
 */
const CLOUDFLARE_IMAGE_PREFIX = /\/cdn-cgi\/image\/[^/]+\//

function normalizeImageUrl(url) {
  if (!url) return url

  return url.replace(CLOUDFLARE_IMAGE_PREFIX, '/')
}

function normalizeThumbnail(thumbnail, url) {
  if (!thumbnail) return url

  return normalizeImageUrl(thumbnail)
}

/**
 * Thumbnail that falls back to the full-size URL when the supplier thumbnail
 * itself cannot be loaded.
 */
function GalleryThumbnail({ src, fallbackSrc, ...props }) {
  const [currentSrc, setCurrentSrc] = useState(src)

  useEffect(() => {
    setCurrentSrc(src)
  }, [src])

  return (
    <ImageWithSkeleton
      {...props}
      src={currentSrc}
      onError={() => {
        if (fallbackSrc && currentSrc !== fallbackSrc) {
          setCurrentSrc(fallbackSrc)
        }
      }}
    />
  )
}

/**
 * Build the gallery from the API payload. The gallery only shows the
 * screenshots: `imageUrl` is the cover used by the product cards, not a slide.
 * The backend may send screenshots either as objects (`{ url, thumbnail }`) or
 * as plain URL strings.
 */
function buildMedia(screenshots, productName) {
  const gallery = []
  const seen = new Set()

  const add = (url, thumbnail, alt) => {
    const normalizedUrl = normalizeImageUrl(url)

    if (!normalizedUrl || seen.has(normalizedUrl)) return

    seen.add(normalizedUrl)
    gallery.push({
      type: 'image',
      url: normalizedUrl,
      thumbnail: normalizeThumbnail(thumbnail, normalizedUrl) ?? normalizedUrl,
      alt,
    })
  }

  if (Array.isArray(screenshots)) {
    screenshots.forEach((screenshot, index) => {
      const alt = productName
        ? `Capture d'écran ${index + 1} — ${productName}`
        : `Capture d'écran ${index + 1}`

      if (typeof screenshot === 'string') {
        add(screenshot, screenshot, alt)
        return
      }

      add(screenshot?.url, screenshot?.thumbnail, alt)
    })
  }

  return gallery
}

function ProductMediaGallery({ screenshots, productName, loading = false }) {
  const media = buildMedia(screenshots, productName)
  const hasMedia = media.length > 0
  const mediaKey = media[0]?.url ?? ''

  const [activeMedia, setActiveMedia] = useState(0)
  const [thumbnailStart, setThumbnailStart] = useState(0)

  // Reset the gallery when another product is loaded.
  useEffect(() => {
    setActiveMedia(0)
    setThumbnailStart(0)
  }, [mediaKey])

  // Clamp the indexes so they never point outside the current gallery.
  const activeIndex = hasMedia ? Math.min(activeMedia, media.length - 1) : 0
  const lastThumbnailStart = Math.max(0, media.length - 5)
  const firstThumbnail = Math.min(thumbnailStart, lastThumbnailStart)

  const previousMedia = () => {
    setActiveMedia((current) => {
      const index = Math.min(current, media.length - 1)
      return index === 0 ? media.length - 1 : index - 1
    })
  }

  const nextMedia = () => {
    setActiveMedia((current) => {
      const index = Math.min(current, media.length - 1)
      return index === media.length - 1 ? 0 : index + 1
    })
  }

  const previousThumbnails = () => {
    setThumbnailStart((current) => Math.max(0, current - 1))
  }

  const nextThumbnails = () => {
    setThumbnailStart((current) => Math.min(lastThumbnailStart, current + 1))
  }

  const placeholderClass = loading ? 'image-skeleton' : 'bg-primary-700/40'

  return (
    <div className="min-w-0">

      {/* =========================
          MAIN MEDIA
      ========================== */}
      {/* The parent clips everything: image corners stay rounded, and the
          arrows are hidden as soon as they slide past the frame, so they only
          appear while entering the picture. */}
      <div className="group relative aspect-video overflow-hidden rounded-lg bg-primary">

        {hasMedia ? (
          <ImageWithSkeleton
            key={media[activeIndex].url}
            src={media[activeIndex].url}
            alt={media[activeIndex].alt}
            loading="eager"
            fetchPriority="high"
            containerClassName="h-full w-full"
          />
        ) : (
          <span
            aria-hidden="true"
            className={cn('absolute inset-0', placeholderClass)}
          />
        )}

        {/* Side scrims — a soft dark gradient on each edge so the white
            chevrons stay readable on bright screenshots. They fade in/out
            with the arrows, and only react to a real keyboard focus. */}
        {hasMedia && media.length > 1 && (
          <>
            <span
              aria-hidden="true"
              className="
                pointer-events-none absolute inset-y-0 left-0 w-24
                bg-linear-to-r from-black/70 via-black/30 to-transparent
                opacity-0 transition-opacity duration-300 ease-material
                group-hover:opacity-100 group-has-[:focus-visible]:opacity-100
                [@media(hover:none)]:opacity-100
              "
            />
            <span
              aria-hidden="true"
              className="
                pointer-events-none absolute inset-y-0 right-0 w-24
                bg-linear-to-l from-black/70 via-black/30 to-transparent
                opacity-0 transition-opacity duration-300 ease-material
                group-hover:opacity-100 group-has-[:focus-visible]:opacity-100
                [@media(hover:none)]:opacity-100
              "
            />
          </>
        )}

        {hasMedia && media.length > 1 && (
          <>
            {/* Previous — rests inside the picture. It starts one full button
                width outside the frame and slides in when the gallery is
                hovered; on leave it slides back out while fading. On touch
                screens (no hover) it stays visible and in place, otherwise the
                control would be unreachable. */}
            <IconButton
              shape="pill"
              onClick={previousMedia}
              aria-label="Image précédente"
              className="
                absolute left-2 top-1/2 z-10 size-14
                -translate-x-14 -translate-y-1/2
                text-white hover:bg-transparent active:scale-100
                opacity-0 transition-[transform,opacity] duration-300 ease-material
                group-hover:translate-x-0 group-hover:opacity-100
                focus-visible:translate-x-0 focus-visible:opacity-100
                [@media(hover:none)]:translate-x-0
                [@media(hover:none)]:opacity-100
              "
            >
              <ChevronLeft
                size={44}
                strokeWidth={1.5}
                className="drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
              />
            </IconButton>

            {/* Next */}
            <IconButton
              shape="pill"
              onClick={nextMedia}
              aria-label="Image suivante"
              className="
                absolute right-2 top-1/2 z-10 size-14
                translate-x-14 -translate-y-1/2
                text-white hover:bg-transparent active:scale-100
                opacity-0 transition-[transform,opacity] duration-300 ease-material
                group-hover:translate-x-0 group-hover:opacity-100
                focus-visible:translate-x-0 focus-visible:opacity-100
                [@media(hover:none)]:translate-x-0
                [@media(hover:none)]:opacity-100
              "
            >
              <ChevronRight
                size={44}
                strokeWidth={1.5}
                className="drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
              />
            </IconButton>
          </>
        )}

      </div>


      {/* =========================
          THUMBNAILS
      ========================== */}
      <div className="flex items-center gap-3 mt-3">

        {/* Previous thumbnails */}
        <IconButton
          shape="pill"
          onClick={previousThumbnails}
          disabled={!hasMedia || firstThumbnail === 0}
          aria-label="Miniatures précédentes"
          className="shrink-0 w-9 h-9 bg-primary border border-primary-100/10 text-white enabled:hover:bg-primary-600 disabled:opacity-30 disabled:border-none"
        >
          <ChevronLeft size={18} />
        </IconButton>


        {/* Thumbnail grid */}
        <div className="grid grid-cols-5 gap-3 flex-1">

          {hasMedia
            ? media
                .slice(firstThumbnail, firstThumbnail + 5)
                .map((item, index) => {

                  const actualIndex = firstThumbnail + index

                  return (
                    <button
                      key={item.url}
                      type="button"
                      onClick={() => setActiveMedia(actualIndex)}
                      className={`
                        relative
                        aspect-video
                        overflow-hidden
                        rounded-md
                        cursor-pointer
                        transition-opacity
                        ${
                          activeIndex === actualIndex
                            ? 'ring-2 ring-secondary'
                            : 'opacity-60 hover:opacity-100'
                        }
                      `}
                    >
                      <GalleryThumbnail
                        src={item.thumbnail}
                        fallbackSrc={item.url}
                        alt={item.alt}
                        containerClassName="absolute inset-0"
                        skeletonClassName="rounded-card"
                      />
                    </button>
                  )
                })
            : Array.from({ length: SKELETON_THUMBNAILS }).map((_, index) => (
                <span
                  key={index}
                  aria-hidden="true"
                  className={cn(
                    'relative aspect-video overflow-hidden rounded-card',
                    placeholderClass
                  )}
                />
              ))}

        </div>


        {/* Next thumbnails */}
        <IconButton
          shape="pill"
          onClick={nextThumbnails}
          disabled={!hasMedia || firstThumbnail >= lastThumbnailStart}
          aria-label="Miniatures suivantes"
          className="shrink-0 w-9 h-9 bg-primary border border-primary-100/10 text-white enabled:hover:bg-primary-600 disabled:opacity-30 disabled:border-none"
        >
          <ChevronRight size={18} />
        </IconButton>

      </div>

    </div>
  )
}

export default ProductMediaGallery
