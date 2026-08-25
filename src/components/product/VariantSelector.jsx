import { formatCurrency } from '../../utils/formatCurrency'

export default function VariantSelector({ sizes, basePrice, selectedId, onChange }) {
  if (!sizes || sizes.length === 0) return null

  return (
    <div>
      <h3 className="text-cream-100 font-semibold text-sm mb-3">Choose Size</h3>
      <div className="grid grid-cols-3 gap-3">
        {sizes.map((size) => {
          const active = size.id === selectedId
          return (
            <button
              key={size.id}
              onClick={() => onChange(size)}
              className={`rounded-xl border px-3 py-3 text-center transition-colors ${
                active
                  ? 'border-amber-500 bg-amber-500/10'
                  : 'border-charcoal-700 hover:border-charcoal-600'
              }`}
            >
              <span className={`block text-sm font-semibold ${active ? 'text-amber-500' : 'text-cream-100'}`}>
                {size.label}
              </span>
              <span className="block text-xs text-cream-500 mt-1">
                {formatCurrency(basePrice + size.priceDelta)}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
