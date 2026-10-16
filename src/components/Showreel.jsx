import { Play } from 'lucide-react'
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

/* kept short on purpose: long single-line strings are
   what your paste pipeline clips mid-quote */
const ALLOW =
  'accelerometer; autoplay; clipboard-write; ' +
  'encrypted-media; gyroscope; picture-in-picture'

const IMG =
  'w-full h-full object-cover opacity-60 ' +
  'grayscale-[40%]'

const BOX =
  'absolute inset-0 flex flex-col items-center ' +
  'justify-center gap-4 text-center px-6'

const TAG =
  'font-mono text-[11px] tracking-[0.3em] ' +
  'text-paper/90'

const HINT =
  'font-mono text-[10px] tracking-[0.15em] ' +
  'text-fog max-w-md leading-relaxed'

const META =
  'mt-4 flex flex-wrap gap-x-10 gap-y-2 font-mono ' +
  'text-[10px] tracking-[0.25em] text-fog'

const PLACEHOLDER_IMG =
  'https://picsum.photos/seed/' +
  'stickforge-showreel/1920/1080'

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
        meta="BEST OF — CUT TBD"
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
              title="Stickforge Studio showreel"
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
          <div
            className={
              'relative aspect-video w-full ' +
              'overflow-hidden'
            }
          >
            <img
              src={PLACEHOLDER_IMG}
              alt="Showreel placeholder frame"
              className={IMG}
              loading="lazy"
              decoding="async"
            />
            <div className={BOX}>
              <span
                className={
                  'grid place-items-center ' +
                  'w-16 h-16 ' +
                  'border border-paper/60 text-paper'
                }
              >
                <Play size={20} className="ml-0.5" />
              </span>
              <p className={TAG}>
                SHOWREEL — FILE PENDING
              </p>
              <p className={HINT}>
                Drop the reel at{' '}
                <code className="text-signal">
                  /public/showreel.mp4
                </code>{' '}
                or set{' '}
                <code className="text-signal">
                  showreelSrc
                </code>{' '}
                in{' '}
                <code className="text-signal">
                  src/config/site.js
                </code>{' '}
                (mp4, YouTube or Drive link)
              </p>
            </div>
          </div>
        )}
      </div>

      <div data-reveal className={META}>
        <span>RUNTIME — TBD</span>
        <span>SOUND DESIGN — TBD</span>
        <span>GRADE — TBD</span>
        <span className="text-signal">25 FPS</span>
      </div>
    </section>
  )
}
