import SectionTag from './SectionTag'

const facts = [
  { k: 'CLIENTS SERVED', v: null, big: '50+' },
  { k: 'DISCIPLINES', v: null, big: '10' },
  { k: 'FOUNDED', v: '[2026]' },
  { k: 'LOCATION', v: '[Remote]' },
]

export default function About() {
  return (
    <section id="about" className="mx-auto max-w-[1400px] px-5 md:px-10 py-24 md:py-36 scroll-mt-20">
      <SectionTag index="04" title="THE STUDIO" meta="STICKFORGE — WHO WE ARE" />

      <div className="grid md:grid-cols-12 gap-10 md:gap-16">
        <div className="md:col-span-7" data-reveal>
          <h2 className="display text-4xl md:text-6xl leading-[0.95]">
            A small studio,
            <br />
            obsessed with <span className="text-signal">the cut.</span>
          </h2>
          <div className="mt-8 space-y-5 text-fog max-w-xl leading-relaxed">
            <p>
              Stickforge Studio is a video editing and creative production practice.
              We take raw footage — interviews, gameplay, travel, archive — and forge
              it into pieces people finish watching.
            </p>
            <p>
              To date we’ve delivered edits for{' '}
              <span className="text-paper">more than 50 clients</span>: YouTubers,
              podcasters, brands and independent filmmakers.
            </p>
          </div>
        </div>

        <div className="md:col-span-4 md:col-start-9" data-reveal>
          <dl className="border-t border-line">
            {facts.map((f) => (
              <div key={f.k} className="border-b border-line py-5 flex items-baseline justify-between gap-4">
                <dt className="font-mono text-[10px] tracking-[0.25em] text-fog">{f.k}</dt>
                <dd className={f.big ? 'display text-4xl md:text-5xl text-right' : 'font-mono text-[11px] text-fog text-right'}>
                  {f.big ?? f.v}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
