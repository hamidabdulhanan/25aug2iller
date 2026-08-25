import { ShoppingBag } from 'lucide-react'
import { useCart } from '../../context/CartContext'

export default function CartButton({ className = '' }) {
  const { itemCount, openDrawer } = useCart()
  return (
    <button
      onClick={openDrawer}
      aria-label={`Cart, ${itemCount} item${itemCount === 1 ? '' : 's'}`}
      className={`relative inline-flex items-center justify-center w-10 h-10 rounded-full hover:bg-charcoal-700/60 transition-colors ${className}`}
    >
      <ShoppingBag size={20} className="text-cream-100" />
      {itemCount > 0 && (
        <span className="absolute -top-0.5 -right-0.5 bg-amber-500 text-charcoal-950 text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
          {itemCount}
        </span>
      )}
    </button>
  )
}
