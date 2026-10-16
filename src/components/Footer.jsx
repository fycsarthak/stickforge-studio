import { site } from '../config/site'

const WORDMARK =
  'block display leading-none text-outline ' +
  'hover:text-paper transition-colors duration-500 ' +
  'text-[11vw] md:text-[9vw]'

const BOTTOM =
  'mt-12 flex flex-col md:flex-row md:items-end ' +
  'justify-between gap-8 border-t border-line pt-8'

const NAVLIST =
  'flex flex-wrap gap-x-8 gap-y-2 font-mono ' +
  'text-[10px] tracking-[0.25em] uppercase text-fog'

export default function Footer() {
  return (
    <footer className="border-t border-line bg-panel md:pb-8">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10 pt-16 pb-10">
        <a href="#top" aria-label="Back to top" className={WORDMARK}>
          Stickforge
        </a>

        <div className={BOTTOM}>
          <nav aria-label="Footer">
            <ul className={NAVLIST}>
              {[
                ['Work', '#work'],
                ['Services', '#services'],
                ['About', '#about'],
                ['Contact', '#contact'],
              ].map(([l, h]) => (
                <li key={h}>
                  <a className="hover:text-paper transition-colors" href={h}>
                    {l}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <p className="font-mono text-[10px] tracking-[0.2em] text-fog">
            © {new Date().getFullYear()}{' '}
            {site.name.toUpperCase()} — ALL EMBEDDED VIDEOS
            REMAIN THE PROPERTY OF THEIR CREATORS.
          </p>
          <span className="font-mono text-[10px] tracking-[0.25em] text-signal">
            CUT AT 25FPS
          </span>
        </div>
      </div>
    </footer>
  )
}