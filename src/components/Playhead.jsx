import { useEffect, useState } from 'react'

/** Fixed bottom "timeline" — scrolling scrubs the playhead. */
export default function Playhead() {
  const [p, setP] = useState(0)

  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight
        setP(max > 0 ? Math.min(1, window.scrollY / max) : 0)
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  // Treat the page as a 90-second reel at 25fps.
  const tf = Math.round(p * 25 * 90)
  const ff = String(tf % 25).padStart(2, '0')
  const ss = String(Math.floor(tf / 25) % 60).padStart(2, '0')
  const mm = String(Math.floor(tf / 1500)).padStart(2, '0')

  return (
    <div aria-hidden="true" className="fixed bottom-0 inset-x-0 z-[55] hidden md:block border-t border-line bg-ink/90">
      <div className="relative h-8 flex items-center">
        <div
          className="absolute inset-0 opacity-40"
          style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 9px, #2a2a2a 9px 10px)' }}
        />
        <div className="absolute top-0 bottom-0 w-px bg-signal" style={{ left: `${p * 100}%` }} />
        <div
          className="absolute top-1/2 -translate-y-1/2 h-2.5 w-2.5 bg-signal"
          style={{ left: `calc(${p * 100}% - 5px)`, clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }}
        />
        <span className="relative ml-4 font-mono text-[10px] tracking-[0.2em] text-fog">
          TC 00:{mm}:{ss}:{ff} — 25FPS
        </span>
        <span className="absolute right-4 font-mono text-[10px] tracking-[0.2em] text-fog">
          SCROLL = SCRUB
        </span>
      </div>
    </div>
  )
}
