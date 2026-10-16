import { ArrowUpRight, FolderOpen } from 'lucide-react'

/* Tailwind classes live HERE, not in the data file. */
const SPAN = {
  3: 'md:col-span-3',
  4: 'md:col-span-4',
  5: 'md:col-span-5',
  7: 'md:col-span-7',
  8: 'md:col-span-8',
}

const SHAPE = {
  wide: 'aspect-video',
  std: 'aspect-[4/3]',
  vert: 'aspect-[9/16]',
}

const WRAP = 'card-in group text-left w-full '

const FRAME =
  'relative overflow-hidden bg-panel ' +
  'border border-line '

const IMGCLS =
  'absolute inset-0 w-full h-full object-cover ' +
  'grayscale-[30%] transition-all duration-700 ' +
  'ease-out group-hover:scale-[1.04] ' +
  'group-hover:grayscale-0'

const SHADE =
  'absolute inset-0 bg-gradient-to-t from-ink/70 ' +
  'via-transparent to-transparent opacity-80'

const CHIP =
  'font-mono text-[9px] tracking-[0.25em] ' +
  'text-paper/80 border border-paper/25 px-2 py-1'

const ARROW =
  'absolute bottom-3 right-3 grid place-items-center ' +
  'w-9 h-9 border border-paper/40 text-paper ' +
  'opacity-0 translate-y-2 transition-all ' +
  'duration-300 group-hover:opacity-100 ' +
  'group-hover:translate-y-0'

const FOLDERCHIP =
  'absolute bottom-3 right-3 flex items-center gap-2 ' +
  'border border-paper/40 bg-ink/70 px-2 py-1 ' +
  'font-mono text-[9px] tracking-[0.25em] text-paper'

const TIMECLS =
  'absolute bottom-3 left-3 font-mono text-[9px] ' +
  'tracking-[0.25em] text-fog'

const METAROW =
  'flex items-baseline justify-between gap-4 pt-3'

const CLIENTCLS =
  'font-mono text-[10px] text-fog whitespace-nowrap'

export default function ProjectCard({
  project: p,
  index,
  onOpen,
}) {
  const thumb = p.thumb || (
    'https://picsum.photos/seed/' + p.seed +
    '/' + p.w + '/' + p.h
  )
  const delay = { animationDelay: index * 60 + 'ms' }
  const cls = WRAP + (SPAN[p.span] || SPAN[4])

  const frame = (
    <div className={FRAME + (SHAPE[p.shape] || SHAPE.wide)}>
      <img
        src={thumb}
        alt={p.title + ' — ' + p.category}
        loading="lazy"
        decoding="async"
        onError={p.thumbFallback ? (e) => {
          e.currentTarget.onerror = null
          e.currentTarget.src = p.thumbFallback
        } : undefined}
        className={IMGCLS}
      />
      <div aria-hidden="true" className={SHADE} />
      <span className={'absolute top-3 left-3 ' + CHIP}>
        {String(index + 1).padStart(2, '0')}
      </span>
      <span
        className={'absolute top-3 right-3 uppercase ' + CHIP}
      >
        {p.category}
      </span>
      <span className={TIMECLS}>{p.duration}</span>
      {p.linkType === 'folder' ? (
        <span className={FOLDERCHIP}>
          <FolderOpen size={12} /> OPEN FOLDER
        </span>
      ) : (
        <span className={ARROW}>
          <ArrowUpRight size={14} />
        </span>
      )}
    </div>
  )

  const meta = (
    <div className={METAROW}>
      <h3 className="display text-lg md:text-xl">
        {p.title}
      </h3>
      <span className={CLIENTCLS}>{p.client}</span>
    </div>
  )

  /* Drive folders = real link, new tab.
     YouTube = button that opens the in-site modal. */
  if (p.linkType === 'folder') {
    return (
      <a
        href={p.videoUrl}
        target="_blank"
        rel="noreferrer"
        style={delay}
        className={cls + ' block'}
      >
        {frame}
        {meta}
      </a>
    )
  }

  return (
    <button onClick={onOpen} style={delay} className={cls}>
      {frame}
      {meta}
    </button>
  )
}