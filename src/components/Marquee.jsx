const items = [
  'Motion Graphics', '2D Animation', 'Short Form', 'Documentary', 'Fan-Page Edits',
  'Long-Form', 'Podcasts', 'Gaming', 'Vlogs', 'Challenge Videos',
]

export default function Marquee() {
  const row = [...items, ...items]
  return (
    <div className="marquee border-y border-line bg-panel overflow-hidden py-4" aria-hidden="true">
      <div className="marquee-track flex w-max">
        {row.map((t, i) => (
          <span key={i} className="flex items-center whitespace-nowrap font-mono text-[11px] tracking-[0.3em] uppercase text-fog px-6">
            {t}
            <span className="text-signal pl-12">▮</span>
          </span>
        ))}
      </div>
    </div>
  )
}
