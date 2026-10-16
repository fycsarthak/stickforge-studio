import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import Nav from './components/Nav'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import Showreel from './components/Showreel'
import Portfolio from './components/Portfolio'
import Services from './components/Services'
import About from './components/About'
import Clients from './components/Clients'
import Contact from './components/Contact'
import Footer from './components/Footer'
import Playhead from './components/Playhead'
import GrainOverlay from './components/GrainOverlay'
import useReducedMotion from './hooks/useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const reduced = useReducedMotion()

  // One-pass scroll choreography for every [data-reveal] element.
  useEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.fromTo(
          el,
          { autoAlpha: 0, y: 26 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          },
        )
      })
    })
    const onLoad = () => ScrollTrigger.refresh()
    window.addEventListener('load', onLoad)
    return () => {
      window.removeEventListener('load', onLoad)
      ctx.revert()
    }
  }, [reduced])

  return (
    <>
      <a
        href="#work"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-paper focus:text-ink focus:px-4 focus:py-2 font-mono text-xs"
      >
        Skip to work
      </a>

      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Showreel />
        <Portfolio />
        <Services />
        <About />
        <Clients />
        <Contact />
      </main>
      <Footer />

      <Playhead />
      <GrainOverlay />
    </>
  )
}
// deploy trigger Saturday 17 October 2026 01:43:19 AM IST
