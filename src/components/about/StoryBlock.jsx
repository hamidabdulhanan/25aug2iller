export default function StoryBlock({ eyebrow, title, children }) {
  return (
    <div className="max-w-3xl">
      <span className="text-amber-500 text-xs font-bold uppercase tracking-[0.2em]">{eyebrow}</span>
      <h2 className="font-display text-3xl text-cream-50 mt-2 mb-4">{title}</h2>
      <p className="text-cream-300 leading-relaxed">{children}</p>
    </div>
  )
}
