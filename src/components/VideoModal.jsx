import { useEffect } from 'react'
import { ExternalLink, X } from 'lucide-react'
import { toEmbed } from '../lib/embed'

const HEADROW =
  'flex items-center justify-between border-b ' +
  'border-line px-4 py-3'

const HEADTXT =
  'font-mono text-[10px] tracking-[0.25em] ' +
  'text-fog uppercase'

const STAGE = 'relative bg-black'

const LOADING =
  'absolute inset-0 grid place-items-center ' +
  'font-mono text-[10px] tracking-[0.3em] text-fog'

const FOOT =
  'px-4 py-4 flex flex-wrap items-center ' +
  'justify-between gap-4'

const OUTLINK =
  'inline-flex items-center gap-2 border border-line ' +
  'px-4 py-2 font-mono text-[10px] tracking-[0.2em] ' +
  'uppercase hover:border-signal hover:text-signal ' +
  'transition-colors'

export default function VideoModal({ project: p, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const embed = p.videoUrl ? toEmbed(p.videoUrl) : null
  const vert = p.shape === 'vert'

  return (
    <div
      className={
        'fixed inset-0 z-[60] flex items-center ' +
        'justify-center p-4 md:p-10'
      }
      role="dialog"
      aria-modal="true"
      aria-label={p.title}
    >
      <button
        className="absolute inset-0 bg-ink/90 cursor-default"
        onClick={onClose}
        aria-label="Close video"
      />

      <div
        className={
          'relative w-full border border-line bg-panel ' +
          (vert ? 'max-w-md' : 'max-w-4xl')
        }
      >
        <div className={HEADROW}>
          <span className={HEADTXT}>
            {p.category} — {p.duration}
          </span>
          <button
            onClick={onClose}
            className={
              'text-fog hover:text-paper transition-colors'
            }
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <div
          className={
            STAGE + ' ' +
            (vert ? 'aspect-[9/16]' : 'aspect-video')
          }
        >
          <span className={LOADING} aria-hidden="true">
            LOADING PLAYER…
          </span>
          {embed && (
            <iframe
              src={embed}
              title={p.title}
              className="absolute inset-0 w-full h-full"
              loading="lazy"
              allow={
                'autoplay; fullscreen; picture-in-picture; ' +
                'encrypted-media'
              }
              allowFullScreen
            />
          )}
        </div>

        <div className={FOOT}>
          <div>
            <h3 className="display text-lg">{p.title}</h3>
            <p
              className={
                'text-fog text-sm mt-1 max-w-lg'
              }
            >
              {p.note}
            </p>
          </div>
          {p.videoUrl && (
            <a
              href={p.videoUrl}
              target="_blank"
              rel="noreferrer"
              className={OUTLINK}
            >
              Watch original <ExternalLink size={12} />
            </a>
          )}
        </div>
      </div>
    </div>
  )
}