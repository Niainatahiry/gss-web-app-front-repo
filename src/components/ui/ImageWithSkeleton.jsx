import { useEffect, useRef, useState } from 'react'
import { ImageOff } from 'lucide-react'
import { cn } from '../../lib/cn'

/**
 * Image with a reserved frame and a shimmering skeleton while it loads.
 *
 * `containerClassName` sizes the frame (aspect ratio or explicit height) so the
 * layout never shifts; `className` is applied to the <img> itself. The image
 * stays hidden until the *current* `src` is ready, which also makes gallery
 * navigation change the frame immediately instead of waiting on the network.
 */
function ImageWithSkeleton({
  src,
  alt = '',
  className = '',
  containerClassName = '',
  skeletonClassName = '',
  loading = 'lazy',
  decoding = 'async',
  fetchPriority,
  onLoad,
  onError,
  ...props
}) {
  const imageRef = useRef(null)
  const [loadedSrc, setLoadedSrc] = useState(null)
  const [errorSrc, setErrorSrc] = useState(null)

  const status = !src
    ? 'error'
    : loadedSrc === src
      ? 'loaded'
      : errorSrc === src
        ? 'error'
        : 'loading'

  useEffect(() => {
    const image = imageRef.current

    if (!src || !image) return

    // A cached image can finish before React attaches onLoad.
    if (image.complete) {
      if (image.naturalWidth > 0) {
        setLoadedSrc(src)
      } else {
        setErrorSrc(src)
      }
    }
  }, [src])

  const handleLoad = (event) => {
    setLoadedSrc(src)
    onLoad?.(event)
  }

  const handleError = (event) => {
    setErrorSrc(src)
    onError?.(event)
  }

  return (
    <span className={cn('relative block overflow-hidden', containerClassName)}>
      {status !== 'loaded' && (
        <span
          aria-hidden="true"
          className={cn(
            'image-skeleton absolute inset-0',
            status === 'error' && 'image-skeleton--static',
            skeletonClassName
          )}
        />
      )}

      {status === 'error' && (
        <span
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center text-white/25"
        >
          <ImageOff size={24} />
        </span>
      )}

      {src && (
        <img
          ref={imageRef}
          src={src}
          alt={alt}
          loading={loading}
          decoding={decoding}
          fetchPriority={fetchPriority}
          onLoad={handleLoad}
          onError={handleError}
          className={cn(
            'relative h-full w-full object-cover transition-opacity duration-500 ease-material motion-reduce:transition-none',
            status === 'loaded' ? 'opacity-100' : 'opacity-0',
            className
          )}
          {...props}
        />
      )}
    </span>
  )
}

export default ImageWithSkeleton
