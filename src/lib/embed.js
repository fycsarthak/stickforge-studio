/* Embed helpers: YouTube / Vimeo / Google Drive -> iframe
   player URLs, plus direct-file detection for <video>. */

const FILE_RE = /\.(mp4|webm|ogg|ogv|mov|m4v)(\?.*)?$/i

export function isDirectVideo(url) {
  if (!url) return false
  if (url.startsWith('/') && !url.startsWith('//')) {
    return true
  }
  return FILE_RE.test(url)
}

function driveId(url) {
  const u = new URL(url)
  if (!u.hostname.includes('drive.google.com')) {
    return null
  }
  const m = u.pathname.match(/\/file\/d\/([^/]+)/)
  if (m) return m[1]
  return u.searchParams.get('id')
}

const YT = 'https://www.youtube-nocookie.com/embed/'

export function toEmbed(url) {
  try {
    const u = new URL(url)

    const dId = driveId(url)
    if (dId) {
      return 'https://drive.google.com/file/d/'
        + dId + '/preview'
    }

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
      const id = u.pathname.split('/').filter(Boolean)[0]
      if (id) return 'https://player.vimeo.com/video/' + id
    }

    return url
  } catch {
    return url
  }
}
