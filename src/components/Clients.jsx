import { ArrowUpRight, Youtube } from 'lucide-react'
import SectionTag from './SectionTag'

/* Client channels supplied + approved by the studio. */
const channels = [
  {
    handle: '@wallyverseyt',
    url: 'https://www.youtube.com/@wallyverseyt',
  },
  {
    handle: '@salishforreal',
    url: 'https://youtube.com/@salishforreal',
  },
  {
    handle: '@ponpuzzle',
    url: 'https://www.youtube.com/@ponpuzzle',
  },
  {
    handle: '@brownnoiseshow',
    url: 'https://youtube.com/@brownnoiseshow',
  },
  {
    handle: '@drewno13yt',
    url: 'https://youtube.com/@drewno13yt',
  },
]

const WRAP =
  'mx-auto max-w-[1400px] px-5 md:px-10 ' +
  'py-20 md:py-28'

const LEDE =
  'max-w-lg text-fog text-sm leading-relaxed mb-10'

const GRID =
  'grid grid-cols-1 sm:grid-cols-3 ' +
  'lg:grid-cols-5 border-t border-l border-line'

const CELL =
  'border-r border-b border-line group ' +
  'min-h-[130px] block'

const INNER =
  'w-full h-full flex flex-col items-center ' +
  'justify-center gap-2 px-3 text-center ' +
  'text-fog hover:text-paper transition-colors'

const HANDLE =
  'font-mono text-[11px] tracking-[0.2em] break-all'

const ARROWCLS =
  'opacity-0 group-hover:opacity-100 transition-opacity'

const PENDING =
  'mt-6 font-mono text-[10px] tracking-[0.25em] text-fog/60'

export default function Clients() {
  return (
    <section id="clients" className="border-t border-line">
      <div className={WRAP}>
        <SectionTag
          index="05"
          title="CLIENTS"
          meta="CHANNELS — APPROVED FOR CREDIT"
        />
        <p data-reveal className={LEDE}>
          We’ve cut for 50+ channels and brands.
          These creators approved public credit —
          every card opens their channel.
        </p>
        <ul data-reveal className={GRID}>
          {channels.map((c) => (
            <li key={c.handle}>
              <a
                href={c.url}
                target="_blank"
                rel="noreferrer"
                className={CELL}
              >
                <span className={INNER}>
                  <Youtube
                    size={16}
                    className="text-signal"
                  />
                  <span className={HANDLE}>
                    {c.handle}
                  </span>
                  <ArrowUpRight
                    size={12}
                    className={ARROWCLS}
                  />
                </span>
              </a>
            </li>
          ))}
        </ul>
        <p data-reveal className={PENDING}>
          [ ADDITIONAL CLIENT NAMES + LOGOS PENDING APPROVAL ]
        </p>
      </div>
    </section>
  )
}