import { useLocation } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { formatCurrency } from '../../utils/formatCurrency'

// Hidden on product/checkout pages where its own CTA already covers this job.
const HIDDEN_ON = ['/checkout', '/order-confirmation']

export default function MobileOrderBar() {
  const { itemCount, subtotal, openDrawer } = useCart()
  const location = useLocation()

  if (HIDDEN_ON.some((path) => location.pathname.startsWith(path))) return null
  if (itemCount === 0) return null

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-40 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <button
        onClick={openDrawer}
        className="w-full flex items-center justify-between rounded-2xl bg-amber-500 text-charcoal-950 px-4 py-3.5 shadow-[0_10px_30px_-8px_rgba(0,0,0,0.6)]"
      >
        <span className="flex items-center gap-2 font-semibold text-sm">
          <ShoppingBag size={18} />
          {itemCount} item{itemCount > 1 ? 's' : ''} in cart
        </span>
        <span className="font-bold">{formatCurrency(subtotal)}</span>
      </button>
    </div>
  )
}
