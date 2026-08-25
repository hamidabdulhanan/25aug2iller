export default function CategoryFilter({ categories, activeId, onChange }) {
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
      <button
        onClick={() => onChange('all')}
        className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
          activeId === 'all'
            ? 'bg-amber-500 border-amber-500 text-charcoal-950'
            : 'border-charcoal-700 text-cream-300 hover:border-amber-500/50'
        }`}
      >
        All
      </button>
      {categories.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onChange(cat.id)}
          className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
            activeId === cat.id
              ? 'bg-amber-500 border-amber-500 text-charcoal-950'
              : 'border-charcoal-700 text-cream-300 hover:border-amber-500/50'
          }`}
        >
          {cat.name}
        </button>
      ))}
    </div>
  )
}
