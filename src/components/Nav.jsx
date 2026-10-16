import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { site } from '../config/site'

const links = [
  ['Work', '#work'],
  ['Services', '#services'],
  ['About', '#about'],
  ['Contact', '#contact'],
]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
          scrolled || open ? 'bg-ink/90 backdrop-blur-sm border-b border-line' : 'border-b border-transparent'
        }`}
      >
        <nav aria-label="Primary" className="mx-auto max-w-[1400px] px-5 md:px-10 h-16 flex items-center justify-between">
          <a href="#top" className="display text-lg leading-none">
            Stickforge<span className="text-signal">.</span>
            <span className="ml-2 align-middle font-mono text-[9px] tracking-[0.35em] text-fog hidden sm:inline">
              STUDIO
            </span>
          </a>

          <ul className="hidden md:flex items-center gap-8">
            {links.map(([label, href], i) => (
              <li key={href}>
                <a
                  href={href}
                  className="group relative font-mono text-[11px] tracking-[0.25em] uppercase text-fog hover:text-paper transition-colors after:absolute after:left-0 after:-bottom-1.5 after:h-px after:w-0 after:bg-signal after:transition-all after:duration-300 group-hover:after:w-full"
                >
                  <span className="text-signal/80 mr-1.5">0{i + 1}</span>
                  {label}
                </a>
              </li>
            ))}
            <li>
              <a href="#contact" className="border border-line px-4 py-2 font-mono text-[11px] tracking-[0.25em] uppercase hover:bg-paper hover:text-ink transition-colors">
                Start a project
              </a>
            </li>
          </ul>

          <button
            className="md:hidden text-paper p-2"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>
      </header>

      {/* Mobile overlay */}
      {open && (
        <div className="md:hidden fixed inset-0 top-16 z-50 bg-ink flex flex-col px-6 pt-10 pb-8 overflow-y-auto" role="dialog" aria-label="Menu">
          <ul className="space-y-2">
            {links.map(([label, href], i) => (
              <li key={href} className="hero-rise" style={{ animationDelay: `${i * 80}ms` }}>
                <a
                  href={href}
                  onClick={() => setOpen(false)}
                  className="display block text-5xl py-2 hover:text-signal transition-colors"
                >
                  <span className="font-mono text-xs text-signal align-top mr-3">0{i + 1}</span>
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-auto border-t border-line pt-6 flex flex-col gap-2 font-mono text-[11px] tracking-[0.2em] text-fog">
            <a href={`mailto:${site.email}`} className="hover:text-paper transition-colors">{site.email.toUpperCase()}</a>
            <span>50+ CLIENTS — 10 DISCIPLINES</span>
          </div>
        </div>
      )}
    </>
  )
}
