import { useMemo, useState } from 'react'
import { categories, projects } from '../data/projects'
import ProjectCard from './ProjectCard'
import VideoModal from './VideoModal'
import SectionTag from './SectionTag'

const SECTION =
  'mx-auto max-w-[1400px] px-5 md:px-10 ' +
  'py-24 md:py-36 scroll-mt-20'

const HEADROW =
  'flex flex-wrap gap-x-10 gap-y-6 mb-10 md:mb-14 ' +
  'items-end justify-between'

const FILTERS =
  'flex gap-2 overflow-x-auto pb-4 mb-12 -mx-5 px-5 ' +
  'md:mx-0 md:px-0 md:flex-wrap'

const BLOCK =
  'flex items-center gap-4 font-mono text-[10px] ' +
  'tracking-[0.25em] text-fog mb-5'

const GRID =
  'grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-5 ' +
  'items-start'

export default function Portfolio() {
  const [cat, setCat] = useState('All')
  const [active, setActive] = useState(null)

  const list = useMemo(
    () => (cat === 'All'
      ? projects
      : projects.filter((p) => p.category === cat)),
    [cat],
  )

  const count = (c) => (c === 'All'
    ? projects.length
    : projects.filter((p) => p.category === c).length)

  return (
    <section id="work" className={SECTION}>
      <SectionTag
        index="02"
        title="SELECTED WORK"
        meta="REAL CUTS — REAL CHANNELS"
      />

      <div className={HEADROW} data-reveal>
        <h2
          className={
            'display text-4xl md:text-6xl max-w-xl'
          }
        >
          The edit is{' '}
          <span className="text-outline">the story.</span>
        </h2>
        <p
          className={
            'max-w-sm text-fog text-sm leading-relaxed'
          }
        >
          Every cut below plays right here on the site.
          Pick a category to open that shelf of the
          library.
        </p>
      </div>

      <div className={FILTERS} data-reveal>
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            aria-pressed={cat === c}
            className={
              'shrink-0 border px-4 py-2 font-mono ' +
              'text-[10px] tracking-[0.2em] uppercase ' +
              'transition-colors ' +
              (cat === c
                ? 'bg-paper text-ink border-paper'
                : 'border-line text-fog hover:text-paper ' +
                  'hover:border-fog')
            }
          >
            {c} <sup className="ml-1">{count(c)}</sup>
          </button>
        ))}
      </div>

      <div className={BLOCK}>
        <span className="text-signal">[●]</span>
        <span>THE LIBRARY — VIMEO</span>
        <span className="flex-1 border-t border-line" />
        <span>{list.length} CUTS</span>
      </div>

      <div key={cat} className={GRID}>
        {list.map((p, i) => (
          <ProjectCard
            key={p.id}
            project={p}
            index={i}
            onOpen={() => setActive(p)}
          />
        ))}
      </div>

      {active && (
        <VideoModal
          project={active}
          onClose={() => setActive(null)}
        />
      )}
    </section>
  )
}