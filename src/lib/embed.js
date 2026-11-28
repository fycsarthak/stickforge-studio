const FILE_RE = /\.(mp4|webm|ogg|ogv|mov|m4v)(\?.*)?$/i

export function isDirectVideo(url) {
  if (!url) return false
  if (url.startsWith('/') && !url.startsWith('//')) {
    return true
  }
  return FILE_RE.test(url)
}

const YT = 'https://www.youtube-nocookie.com/embed/'
const VM = 'https://player.vimeo.com/video/'
/* clean, professional player: no title/byline/portrait,
   do-not-track, autoplay on open (user clicked) */
const VM_PARAMS =
  '?autoplay=1&title=0&byline=0&portrait=0&dnt=1'

export function toEmbed(url) {
  try {
    const u = new URL(url)

    if (u.hostname.includes('youtu.be')) {
      return YT + u.pathname.slice(1) + '?rel=0'
    }

    if (u.hostname.includes('youtube.com')) {
      if (u.pathname.startsWith('/shorts/')) {
        return YT + u.pathname.split('/')[2] + '?rel=0'
      }
      const v = u.searchParams.get('v')
      if (v) return YT + v + '?rel=0'
      if (u.pathname.startsWith('/embed/')) return url
    }

    if (u.hostname.includes('vimeo.com')) {
      const parts = u.pathname.split('/').filter(Boolean)
      const id = parts[0]
      const hash = parts[1] || u.searchParams.get('h')
      if (id && /^\d+$/.test(id)) {
        return VM + id + VM_PARAMS +
          (hash ? '&h=' + hash : '')
      }
    }

    return url
  } catch {
    return url
  }
}