export default function SectionHeading({ eyebrow, title, description, align = 'left' }) {
  const alignment = align === 'center' ? 'items-center text-center mx-auto' : 'items-start text-left'
  return (
    <div className={`flex flex-col gap-3 max-w-2xl ${alignment}`}>
      {eyebrow && (
        <span className="text-amber-500 text-xs font-bold uppercase tracking-[0.2em]">
          {eyebrow}
        </span>
      )}
      <h2 className="font-display text-3xl sm:text-4xl font-semibold text-cream-50 relative inline-block">
        {title}
        <span className="block h-1 w-14 bg-amber-500 rounded-full mt-3" />
      </h2>
      {description && <p className="text-cream-300 text-base leading-relaxed">{description}</p>}
    </div>
  )
}
