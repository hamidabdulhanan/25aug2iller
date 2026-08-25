import { Trash2 } from 'lucide-react'
import ImageWithFallback from '../ui/ImageWithFallback'
import QuantitySelector from '../product/QuantitySelector'
import { formatCurrency } from '../../utils/formatCurrency'
import { useCart } from '../../context/CartContext'

export default function CartItem({ line }) {
  const { updateQuantity, removeItem } = useCart()

  return (
    <div className="flex gap-4 py-4 border-b border-charcoal-700/60 last:border-0">
      <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-charcoal-800">
        <ImageWithFallback src={line.image} alt={line.name} className="w-full h-full object-cover" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className="text-cream-100 font-semibold text-sm">{line.name}</h4>
            {(line.size || line.addons.length > 0) && (
              <p className="text-cream-500 text-xs mt-0.5">
                {[line.size, ...line.addons].filter(Boolean).join(' • ')}
              </p>
            )}
          </div>
          <button
            onClick={() => removeItem(line.lineId)}
            aria-label={`Remove ${line.name} from cart`}
            className="text-cream-500 hover:text-error-500 shrink-0"
          >
            <Trash2 size={16} />
          </button>
        </div>
        <div className="flex items-center justify-between mt-3">
          <QuantitySelector
            quantity={line.quantity}
            onChange={(q) => updateQuantity(line.lineId, q)}
          />
          <span className="text-amber-500 font-semibold text-sm">
            {formatCurrency(line.unitPrice * line.quantity)}
          </span>
        </div>
      </div>
    </div>
  )
}
