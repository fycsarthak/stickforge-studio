import { useEffect } from 'react'
import { ExternalLink, X } from 'lucide-react'
import { toEmbed } from '../lib/embed'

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

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 md:p-10" role="dialog" aria-modal="true" aria-label={p.title}>
      <button className="absolute inset-0 bg-ink/90 cursor-default" onClick={onClose} aria-label="Close video" />

      <div className="relative w-full max-w-4xl border border-line bg-panel">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <span className="font-mono text-[10px] tracking-[0.25em] text-fog uppercase">
            {p.category} — {p.duration}
          </span>
          <button onClick={onClose} className="text-fog hover:text-paper transition-colors" aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="aspect-video bg-black">
          {embed ? (
            <iframe
              src={embed}
              title={p.title}
              className="w-full h-full"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="w-full h-full grid place-items-center px-6 text-center">
              <div>
                <p className="display text-2xl mb-3">Link pending</p>
                <p className="font-mono text-[11px] tracking-[0.15em] text-fog leading-relaxed">
                  This project’s video URL hasn’t been connected yet.
                  <br />
                  Add <code className="text-signal">videoUrl</code> in{' '}
                  <code className="text-signal">src/data/projects.js</code> to embed it here.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="display text-lg">{p.title}</h3>
            <p className="text-fog text-sm mt-1 max-w-lg">{p.note}</p>
          </div>
          {p.videoUrl && (
            <a
              href={p.videoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 border border-line px-4 py-2 font-mono text-[10px] tracking-[0.2em] uppercase hover:border-signal hover:text-signal transition-colors"
            >
              Watch original <ExternalLink size={12} />
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
