// Resolves Vimeo share links -> numeric player URLs +
// real metadata, writes src/data/vimeo.js.
// Run: node scripts/resolve-vimeo.mjs
import { writeFile, mkdir } from 'node:fs/promises'

const GROUPS = [
  ['Long-form', [
    '71982866-6956-450b-bea3-30a8e462ce1b',
    '529b2383-0062-4a82-a700-f078575e937c',
    'ccab4f43-b827-41a2-9bf5-3ec66e3e9472',
    '890797c6-4e6b-4261-985c-22a54fe9b3fd',
    '11dffabf-ab5e-445a-a410-c729bd5b07e9',
    'f2216f55-e0f9-4974-bb67-fc8b3bced0fb',
    '92bd1c74-56d9-4fb7-bd4d-3ee3e8728b41',
    '65e54646-0c0a-4a81-ae95-3cd1beb3890c',
  ]],
  ['2D Animation', [
    '529b2383-0062-4a82-a700-f078575e937c',
    'cfa8a2d8-9e39-485c-b776-7887a217a25c',
    'e5afed6c-9e0f-450b-aac9-5568c250dfd1',
    '53c9273f-b069-492e-bbc4-fa496f85032c',
    'ce3d5093-6487-43f5-8224-a04731aa565a',
    'a300fd60-4101-4683-93dd-38423c2459ac',
    '753b8854-d097-4a55-819d-f6d82e2adfc4',
    '7f1fd380-5dd4-47c6-9d25-390d58354875',
  ]],
  ['Short-form', [
    '24ad3c1c-ae3d-45e7-9d4f-9c52b3ac9d0d',
    '0157f1ce-645b-46a1-a225-8dbe07931ed9',
    'd91d919d-2576-4659-b842-613a42be0f09',
    '84e9ab7b-ffd1-40a5-9254-93614b445481',
  ]],
  ['Motion Graphics', [
    '22080bb6-3ec0-493b-84b3-adf0e9d5e695',
    '8aa5c775-7390-49bf-aece-444c581dcf44',
    '62dcf354-b191-4a3a-9189-6a41e2d3282f',
    '2085c816-32cb-4dfc-a092-325574d0ace9',
    '0cb9f049-4e96-404f-9d74-e4f4dabfae09',
  ]],
  ['Gaming', [
    'cb3d71b7-0c33-468c-bc02-0e1d9c00a700',
    '436e1124-41b2-406e-87a6-705fd16f96bc',
  ]],
  ['Real Estate & Edits', [
    '01fca1d8-bd40-4a0f-8c1b-4ccd03aec35c',
    '445a7479-586b-4542-a5ef-5f0da15c0b03',
    '87649d9c-93c2-49e7-98d7-deef3998dc9c',
    '1437e318-885f-4c14-9789-a1e715db506f',
  ]],
  ['Clipping', [
    '03817e02-38fa-48ae-aeec-79383a6de872',
    '94ac767b-217b-429c-bce3-8892c4fdd68f',
    'a75f68d1-46cc-4609-8467-a8ee798e49bf',
  ]],
]

const WIDE = [8, 4, 4, 4, 4, 6, 6, 4, 8]
const VERT = [3, 3, 3, 3]
const UA = {
  'User-Agent':
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 ' +
    '(KHTML, like Gecko) Chrome/126.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9',
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const slug = (s) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-')

function pickId(url, body) {
  let m = url.match(
    /vimeo\.com\/(\d+)(?:\/([a-z0-9]+))?/i)
  if (m) return { id: m[1], hash: m[2] || '' }
  m = body.match(/vimeo\.com\/(\d+)\/([a-z0-9]+)/i)
  if (m) return { id: m[1], hash: m[2] }
  m = body.match(/"clip_id"\s*:\s*(\d+)/)
  if (m) {
    const h = body.match(/"hash"\s*:\s*"([a-z0-9]+)"/)
    return { id: m[1], hash: h ? h[1] : '' }
  }
  m = body.match(
    /og:url[^>]*vimeo\.com\/(\d+)(?:\/([a-z0-9]+))?/)
  if (m) return { id: m[1], hash: m[2] || '' }
  return null
}

async function resolve(uuid) {
  const res = await fetch(
    'https://vimeo.com/share/' + uuid,
    { redirect: 'follow', headers: UA },
  )
  const body = await res.text()
  const got = pickId(res.url, body)
  if (!got) throw new Error('no numeric id found')
  const watch = 'https://vimeo.com/' + got.id +
    (got.hash ? '/' + got.hash : '')
  const oe = await fetch(
    'https://vimeo.com/api/oembed.json?url=' +
      encodeURIComponent(watch),
    { headers: UA },
  )
  if (!oe.ok) throw new Error('oEmbed HTTP ' + oe.status)
  return { watch, meta: await oe.json() }
}

async function thumb(meta) {
  const base = meta.thumbnail_url || ''
  const vert = (meta.height || 9) > (meta.width || 16)
  const up = base.replace(
    /_d_\d+x\d+/, vert ? '_d_720x1280' : '_d_1280x720')
  if (up !== base) {
    try {
      const h = await fetch(up, { method: 'HEAD' })
      if (h.ok) return up
    } catch { /* keep base */ }
  }
  return base
}

const fmt = (s) =>
  Math.floor(s / 60) + ':' +
  String(Math.floor(s % 60)).padStart(2, '0')

const out = []
const failed = []
for (const [cat, uuids] of GROUPS) {
  const seen = new Set()
  let i = 0
  for (const uuid of uuids) {
    if (seen.has(uuid)) continue
    seen.add(uuid)
    let done = null
    let err = ''
    for (let tryN = 1; tryN <= 2 && !done; tryN++) {
      try {
        done = await resolve(uuid)
      } catch (e) {
        err = String(e.message || e)
        if (tryN === 1) await sleep(1500)
      }
    }
    if (!done) {
      failed.push(cat + ' | ' + uuid + ' | ' + err)
      console.log('FAIL', cat, uuid, err)
      continue
    }
    const { watch, meta } = done
    const vert =
      (meta.height || 9) > (meta.width || 16)
    const pattern = vert ? VERT : WIDE
    out.push({
      id: slug(cat) + '-' + String(i + 1).padStart(2, '0'),
      title: meta.title || cat + ' — Cut ' + (i + 1),
      category: cat,
      provider: 'vimeo',
      linkType: 'embed',
      videoUrl: watch,
      thumb: await thumb(meta),
      span: pattern[i % pattern.length],
      shape: vert ? 'vert' : 'wide',
      duration: fmt(meta.duration || 0),
      client: 'VIMEO',
      note: 'Plays on site via the Vimeo player.',
    })
    console.log('OK  ', cat, '|', meta.title)
    i += 1
    await sleep(300)
  }
}

const body =
  '// AUTO-GENERATED by scripts/resolve-vimeo.mjs\n' +
  '// Re-run the script to refresh. Do not edit by hand.\n' +
  'export const vimeoProjects = ' +
  JSON.stringify(out, null, 2) + '\n'

await mkdir('src/data', { recursive: true })
await writeFile('src/data/vimeo.js', body)
console.log('\nWrote src/data/vimeo.js —', out.length, 'videos')
if (failed.length) {
  console.log('FAILED — open these in a browser, copy the')
  console.log('address-bar URL, and send them to me:')
  for (const f of failed) console.log(' ', f)
  process.exitCode = 1
}