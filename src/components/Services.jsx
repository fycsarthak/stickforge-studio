import { services } from '../data/services'
import SectionTag from './SectionTag'

export default function Services() {
  return (
    <section id="services" className="border-t border-line bg-panel scroll-mt-20">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10 py-24 md:py-36">
        <SectionTag index="03" title="SERVICES" meta="10 DISCIPLINES — ONE TIMELINE" />

        <div className="grid md:grid-cols-12 gap-10 md:gap-16">
          <div className="md:col-span-4">
            <div className="md:sticky md:top-28" data-reveal>
              <h2 className="display text-4xl md:text-5xl mb-6">
                Every format,
                <br />
                <span className="text-outline">cut to purpose.</span>
              </h2>
              <p className="text-fog text-sm leading-relaxed max-w-xs">
                From 15-second fan edits to 90-minute documentaries — each discipline
                below is a daily practice at the studio, not a checkbox.
              </p>
              <a href="#contact" className="btn-ghost mt-8">Request a quote</a>
            </div>
          </div>

          <ol className="md:col-span-8 border-t border-line">
            {services.map((s) => (
              <li
                key={s.id}
                data-reveal
                className="group grid grid-cols-[auto_1fr] md:grid-cols-[64px_1fr_minmax(0,340px)] gap-x-4 md:gap-x-8 items-baseline border-b border-line py-6 md:py-7 px-2 -mx-2 transition-colors hover:bg-ink/50"
              >
                <span className="font-mono text-[11px] text-signal">{s.n}</span>
                <h3 className="display text-2xl md:text-[34px] transition-transform duration-300 group-hover:translate-x-2">
                  {s.name}
                </h3>
                <p className="col-span-2 md:col-span-1 mt-2 md:mt-0 text-sm text-fog leading-relaxed">
                  {s.copy}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
