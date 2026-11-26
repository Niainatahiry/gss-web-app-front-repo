import { useState } from 'react'
import { uploadAdminImage } from '../../services/admin'

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024

/**
 * Shared upload state for the admin image cards.
 * Validates the file locally before sending it to POST /api/admin/uploads/images.
 */
export function useImageUpload() {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function upload(file) {
    setError('')

    if (!file) return null

    if (!file.type.startsWith('image/')) {
      setError('Le fichier choisi n’est pas une image.')
      return null
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setError('L’image ne doit pas dépasser 5 Mo.')
      return null
    }

    setUploading(true)
    try {
      const data = await uploadAdminImage(file)
      return data?.url ?? null
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Import de l’image impossible.')
      return null
    } finally {
      setUploading(false)
    }
  }

  return { uploading, error, setError, upload }
}

export function isValidImageUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}
