import { site } from '../config/site'
import { toEmbed, isDirectVideo } from '../lib/embed'
import SectionTag from './SectionTag'

const SECTION =
  'mx-auto max-w-[1400px] px-5 md:px-10 ' +
  'py-24 md:py-36'

const FRAME = 'relative border border-line bg-panel'

const CORNERS = [
  'top-0 left-0 border-t border-l',
  'top-0 right-0 border-t border-r',
  'bottom-0 left-0 border-b border-l',
  'bottom-0 right-0 border-b border-r',
]

const PLAYER = 'w-full aspect-video bg-black'

const ALLOW =
  'accelerometer; autoplay; clipboard-write; ' +
  'encrypted-media; gyroscope; picture-in-picture'

const META =
  'mt-4 flex flex-wrap gap-x-10 gap-y-2 font-mono ' +
  'text-[10px] tracking-[0.25em] text-fog'

const EMPTY =
  'relative aspect-video w-full overflow-hidden ' +
  'grid place-items-center bg-panel'

const EMPTYTXT =
  'font-mono text-[11px] tracking-[0.3em] text-fog'

export default function Showreel() {
  const src = site.showreelSrc
  const embed = src && !isDirectVideo(src)
    ? toEmbed(src)
    : null

  return (
    <section id="showreel" className={SECTION}>
      <SectionTag
        index="01"
        title="SHOWREEL"
        meta="LATEST CUT — FULL REEL IN POST"
      />

      <div data-reveal className={FRAME}>
        {CORNERS.map((c) => (
          <span
            key={c}
            aria-hidden="true"
            className={'absolute w-5 h-5 border-signal ' + c}
          />
        ))}

        {src ? (
          embed ? (
            <iframe
              src={embed}
              title="Stickforge Studio — latest cut"
              className={PLAYER}
              loading="lazy"
              allow={ALLOW}
              allowFullScreen
            />
          ) : (
            <video
              controls
              preload="metadata"
              className={PLAYER}
              src={src}
            >
              Your browser does not support video.
            </video>
          )
        ) : (
          <div className={EMPTY}>
            <p className={EMPTYTXT}>
              REEL IN POST — DROPPING SOON
            </p>
          </div>
        )}
      </div>

      <div data-reveal className={META}>
        <span>LATEST CUT — PLAYS ABOVE</span>
        <span>FULL REEL — IN POST</span>
        <span className="text-signal">25 FPS</span>
      </div>
    </section>
  )
}