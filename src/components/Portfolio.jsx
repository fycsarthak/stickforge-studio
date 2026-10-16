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
  'tracking-[0.25em] text-fog mb-5 mt-16 first:mt-0'

const GRID =
  'grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-5 ' +
  'items-start'

const FILLER =
  'card-in md:col-span-8 border border-line bg-panel ' +
  'p-6 flex flex-col justify-between gap-4'

const FOOTNOTE =
  'mt-12 font-mono text-[10px] tracking-[0.2em] text-fog'

export default function Portfolio() {
  const [cat, setCat] = useState('All')
  const [active, setActive] = useState(null)

  const list = useMemo(
    () => (cat === 'All'
      ? projects
      : projects.filter((p) => p.category === cat)),
    [cat],
  )
  const yt = list.filter((p) => p.linkType === 'embed')
  const drv = list.filter((p) => p.linkType === 'folder')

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
        <h2 className="display text-4xl md:text-6xl max-w-xl">
          The edit is{' '}
          <span className="text-outline">the story.</span>
        </h2>
        <p
          className={
            'max-w-sm text-fog text-sm leading-relaxed'
          }
        >
          YouTube cuts play right here on the site.
          Drive folders open in a new tab — each one
          holds multiple full videos.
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

      {yt.length > 0 && (
        <>
          <div className={BLOCK}>
            <span className="text-signal">[A]</span>
            <span>STREAM ON SITE — YOUTUBE</span>
            <span className="flex-1 border-t border-line" />
          </div>
          <div key={'yt' + cat} className={GRID}>
            {yt.map((p, i) => (
              <ProjectCard
                key={p.id}
                project={p}
                index={i}
                onOpen={() => setActive(p)}
              />
            ))}
            <div
              className="hidden"
              style={{ animationDelay: '240ms' }}
            >
              <p
                className={
                  'font-mono text-[10px] ' +
                  'tracking-[0.25em] text-fog'
                }
              >
                NEXT UPLOADS
              </p>
              <p
                className={
                  'text-fog text-sm leading-relaxed ' +
                  'max-w-md'
                }
              >
                More YouTube cuts land in this row as
                links arrive. Add an entry with
                linkType 'embed' in src/data/projects.js
                and it appears here automatically.
              </p>
            </div>
          </div>
        </>
      )}

      {drv.length > 0 && (
        <>
          <div className={BLOCK}>
            <span className="text-signal">[B]</span>
            <span>PROJECT FOLDERS — GOOGLE DRIVE</span>
            <span className="flex-1 border-t border-line" />
          </div>
          <div key={'drv' + cat} className={GRID}>
            {drv.map((p, i) => (
              <ProjectCard
                key={p.id}
                project={p}
                index={i}
                onOpen={() => setActive(p)}
              />
            ))}
          </div>
        </>
      )}

      <p className={FOOTNOTE} data-reveal>
        ● YOUTUBE PLAYS ON-SITE · DRIVE OPENS IN A NEW TAB ·
        ADD LINKS IN{' '}
        <span className="text-signal">
          SRC/DATA/PROJECTS.JS
        </span>
      </p>

      {active && (
        <VideoModal
          project={active}
          onClose={() => setActive(null)}
        />
      )}
    </section>
  )
}