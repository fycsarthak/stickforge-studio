import { useEffect, useState } from 'react'
import { ArrowDown, ArrowRight } from 'lucide-react'

import { site } from '../config/site'
import { hasWebGL } from '../lib/webgl'
import useReducedMotion from '../hooks/useReducedMotion'
import Wavefield, { WavefieldFallback } from '../three/Wavefield'

const GLYPHS = '█▓▒░<>/+*=—01'

const SHADE =
  'pointer-events-none absolute inset-0 ' +
  'bg-[linear-gradient(90deg,' +
  'rgba(8,8,8,0.9)_0%,' +
  'rgba(8,8,8,0.4)_38%,' +
  'transparent_65%)]'

/* mobile-only scrim: on narrow screens the copy spans
   the full width, so dim the field vertically too */
const MOBILE_SCRIM =
  'md:hidden pointer-events-none absolute inset-0 ' +
  'bg-gradient-to-t from-ink/85 via-ink/40 to-ink/10'

const VIGNETTE =
  'pointer-events-none absolute inset-0 ' +
  'bg-[radial-gradient(ellipse_at_center,' +
  'transparent_45%,' +
  'rgba(8,8,8,0.8)_100%)]'

const BADGE =
  'absolute top-20 right-5 md:right-10 z-10 ' +
  'hidden sm:flex items-center gap-2 ' +
  'border border-line bg-ink/60 px-3 py-1.5 ' +
  'font-mono text-[10px] tracking-[0.25em] text-fog'

const COLUMN =
  'relative z-10 mx-auto w-full ' +
  'max-w-[1400px] px-5 md:px-10 ' +
  'flex-1 flex flex-col justify-center ' +
  'pt-28 pb-16 pointer-events-none'

const META =
  'hero-rise font-mono text-[10px] md:text-[11px] ' +
  'tracking-[0.3em] text-fog mb-8 md:mb-10'

/* 11vw on phones: 10 characters fit inside the
   viewport with padding — no more clipped title */
const TITLE =
  'display text-[11vw] md:text-[10.5vw] leading-[0.88]'

const COPY =
  'hero-rise max-w-md text-lg md:text-xl ' +
  'text-fog leading-relaxed'

const CTAS =
  'hero-rise flex flex-wrap gap-3 ' +
  'pointer-events-auto'

const CTA_BTN = 'w-full sm:w-auto justify-center'

const BAR =
  'mx-auto max-w-[1400px] px-5 md:px-10 h-12 flex ' +
  'items-center justify-between font-mono ' +
  'text-[10px] tracking-[0.25em] text-fog'

/** Scramble-decode title — resolves left to right. */
function useScramble(text, delay = 400) {
  const reduced = useReducedMotion()
  const [out, setOut] = useState(() => (reduced ? text : ''))

  useEffect(() => {
    if (reduced) {
      setOut(text)
      return
    }
    let raf = 0
    let frame = 0
    const start = performance.now() + delay
    const tick = (now) => {
      if (now >= start) {
        frame += 1
        const solved = Math.floor((frame - 8) / 2.6)
        if (solved >= text.length) {
          setOut(text)
          return
        }
        setOut(
          text
            .split('')
            .map((ch, i) => (
              i < solved
                ? ch
                : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
            ))
            .join(''),
        )
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [text, delay, reduced])

  return out
}

export default function Hero() {
  const [word1, word2] = site.name.toUpperCase().split(' ')
  const title = useScramble(word1)
  const webgl = hasWebGL()

  return (
    <section
      id="top"
      className={
        'relative min-h-[100svh] flex flex-col ' +
        'overflow-hidden bg-[#0a0813]'
      }
    >
      {webgl ? <Wavefield /> : <WavefieldFallback />}

      <div aria-hidden="true" className={SHADE} />
      <div aria-hidden="true" className={MOBILE_SCRIM} />
      <div aria-hidden="true" className={VIGNETTE} />

      <div className={BADGE}>
        <span className="rec-dot text-signal">●</span>
        HARMONIC FIELD — DRAG TO ROTATE
      </div>

      <div className={COLUMN}>
        <p style={{ animationDelay: '100ms' }} className={META}>
          SCENE 01 — OPENING TITLES&nbsp;&nbsp;
          <span className="rec-dot text-signal">●</span> REC
        </p>

        <h1 aria-label={site.name} className={TITLE}>
          <span aria-hidden="true" className="block">
            {title || '\u00A0'}
          </span>
          <span
            aria-hidden="true"
            style={{ animationDelay: '600ms' }}
            className="block text-outline hero-rise"
          >
            {word2}
          </span>
        </h1>

        <div
          className={
            'mt-10 md:mt-14 flex flex-col md:flex-row ' +
            'md:items-end gap-8 md:gap-16'
          }
        >
          <p style={{ animationDelay: '900ms' }} className={COPY}>
            We turn raw footage into visual experiences —
            edit, motion and sound for creators and brands.
          </p>
          <div
            style={{ animationDelay: '1050ms' }}
            className={CTAS}
          >
            <a href="#work" className={'btn-primary ' + CTA_BTN}>
              Explore our work <ArrowRight size={14} />
            </a>
            <a href="#contact" className={'btn-ghost ' + CTA_BTN}>
              Let’s collaborate
            </a>
          </div>
        </div>
      </div>

      <div className="relative z-10 border-t border-line bg-ink/60">
        <div className={BAR}>
          <span className="flex items-center gap-2">
            <ArrowDown size={12} /> SCROLL
          </span>
          <span className="hidden sm:block">
            MOVE — DISTURB&nbsp;&nbsp;/&nbsp;&nbsp;DRAG — ROTATE
          </span>
          <span className="text-signal">50+ CLIENTS</span>
        </div>
      </div>
    </section>
  )
}