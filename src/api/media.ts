import { API_BASE_URL } from './client'

// Images and songs published from the artist space are served by the API (/media/...).
// Other paths point to files shipped with this site (public/images, public/uploads).
export const mediaUrl = (url?: string | null) => {
  if (!url) return ''
  return url.startsWith('/media/') ? `${API_BASE_URL}${url}` : url
}

// Biography written in the artist space, in the visitor's language when available.
export const artistBio = (artist: any, language: string): string[] => {
  const lang = (language || 'fr').slice(0, 2)
  const translated = lang !== 'fr' ? artist?.bioTranslations?.[lang] : null
  const text: string = (translated || artist?.bio || '').trim()
  return text ? text.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean) : []
}
