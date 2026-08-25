import { Minus, Plus } from 'lucide-react'

export default function QuantitySelector({ quantity, onChange, min = 1, max = 20 }) {
  return (
    <div className="inline-flex items-center gap-4 border border-charcoal-700 rounded-full px-2 py-1.5">
      <button
        onClick={() => onChange(Math.max(min, quantity - 1))}
        disabled={quantity <= min}
        aria-label="Decrease quantity"
        className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-charcoal-700 disabled:opacity-30"
      >
        <Minus size={14} />
      </button>
      <span className="w-6 text-center text-sm font-semibold text-cream-100">{quantity}</span>
      <button
        onClick={() => onChange(Math.min(max, quantity + 1))}
        disabled={quantity >= max}
        aria-label="Increase quantity"
        className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-charcoal-700 disabled:opacity-30"
      >
        <Plus size={14} />
      </button>
    </div>
  )
}
