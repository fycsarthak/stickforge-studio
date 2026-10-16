export default function SectionTag({ index, title, meta }) {
  return (
    <div data-reveal className="flex items-center justify-between gap-4 border-t border-line pt-3 mb-10 md:mb-16">
      <span className="font-mono text-[11px] tracking-[0.25em] text-fog">[ {index} / {title} ]</span>
      {meta && (
        <span className="font-mono text-[10px] tracking-[0.2em] text-fog hidden sm:block text-right">{meta}</span>
      )}
    </div>
  )
}
