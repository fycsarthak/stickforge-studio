// PORTFOLIO DATA — real client links.
// linkType 'embed'  = plays inside the site modal
// linkType 'folder' = opens Google Drive in a new tab

export const projects = [
  // ── [A] YOUTUBE — plays on the site ───────────────────
  {
    id: 'yt-2d-01',
    title: '2D Animation — Cut 01',
    category: '2D Animation',
    linkType: 'embed',
    videoUrl: 'https://youtu.be/VO3LMgzZQMQ',
    thumb:
      'https://i.ytimg.com/vi/VO3LMgzZQMQ/maxresdefault.jpg',
    thumbFallback:
      'https://i.ytimg.com/vi/VO3LMgzZQMQ/hqdefault.jpg',
    span: 8, shape: 'wide',
    duration: 'PLAYS ON SITE',
    client: 'CLIENT — TBD',
    note: 'Title and client pending confirmation.',
  },
  {
    id: 'yt-2d-02',
    title: '2D Animation — Cut 02',
    category: '2D Animation',
    linkType: 'embed',
    videoUrl: 'https://youtu.be/F5SWAf1NILs',
    thumb:
      'https://i.ytimg.com/vi/F5SWAf1NILs/maxresdefault.jpg',
    thumbFallback:
      'https://i.ytimg.com/vi/F5SWAf1NILs/hqdefault.jpg',
    span: 4, shape: 'wide',
    duration: 'PLAYS ON SITE',
    client: 'CLIENT — TBD',
    note: 'Title and client pending confirmation.',
  },
  {
    id: 'yt-2d-03',
    title: '2D Animation — Cut 03',
    category: '2D Animation',
    linkType: 'embed',
    videoUrl: 'https://youtu.be/W4OH0hmH4Mw',
    thumb:
      'https://i.ytimg.com/vi/W4OH0hmH4Mw/maxresdefault.jpg',
    thumbFallback:
      'https://i.ytimg.com/vi/W4OH0hmH4Mw/hqdefault.jpg',
    span: 8, shape: 'wide',
    duration: 'PLAYS ON SITE',
    client: 'CLIENT — TBD',
    note: 'Title and client pending confirmation.',
  },

  // ── [B] GOOGLE DRIVE — folders open in a new tab ──────
  {
    id: 'drv-2d',
    title: '2D Animation — Folder',
    category: '2D Animation',
    linkType: 'folder',
    videoUrl:
      'https://drive.google.com/drive/folders/' +
      '1-pW6dM5jh5cZLbcIzy8cLtrZpQ3nohH8',
    seed: 'stickforge-drive-2d',
    w: 1200, h: 675,
    span: 3, shape: 'wide',
    duration: 'OPENS IN DRIVE',
    client: 'DRIVE FOLDER',
    note: 'Multiple videos — opens in Google Drive.',
  },
  {
    id: 'drv-mg',
    title: 'Motion Graphics — Folder',
    category: 'Motion Graphics',
    linkType: 'folder',
    videoUrl:
      'https://drive.google.com/drive/folders/' +
      '1xizJfeMJOlpUNsTdy5mtIcWzUVYlQgC6',
    seed: 'stickforge-drive-mg',
    w: 1200, h: 675,
    span: 3, shape: 'wide',
    duration: 'OPENS IN DRIVE',
    client: 'DRIVE FOLDER',
    note: 'Multiple videos — opens in Google Drive.',
  },
  {
    id: 'drv-lf',
    title: 'Long-Form — Folder',
    category: 'Long-form',
    linkType: 'folder',
    videoUrl:
      'https://drive.google.com/drive/folders/' +
      '1EknD0CZaLt_R0K0WmRhqlfgTkUcT3HPD',
    seed: 'stickforge-drive-lf',
    w: 1200, h: 675,
    span: 3, shape: 'wide',
    duration: 'OPENS IN DRIVE',
    client: 'DRIVE FOLDER',
    note: 'Multiple videos — opens in Google Drive.',
  },
  {
    id: 'drv-sf',
    title: 'Short Form — Folder',
    category: 'Short-form',
    linkType: 'folder',
    videoUrl:
      'https://drive.google.com/drive/folders/' +
      '1kvunqrVtLzhL_zxYsTzr5Kw3cmNLyJwB',
    seed: 'stickforge-drive-sf',
    w: 1200, h: 675,
    span: 3, shape: 'wide',
    duration: 'OPENS IN DRIVE',
    client: 'DRIVE FOLDER',
    note: 'Multiple videos — opens in Google Drive.',
  },
]

/* Filters derive from the data — new categories appear
   automatically as you add projects. */
export const categories = [
  'All',
  ...Array.from(new Set(projects.map((p) => p.category))),
]
