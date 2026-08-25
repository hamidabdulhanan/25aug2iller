import { useNavigate } from 'react-router-dom'
import { X, Plus, ShoppingBag } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { formatCurrency } from '../../utils/formatCurrency'
import CartItem from './CartItem'
import Button from '../ui/Button'

// The "your order so far" panel — opens right after Add to Cart, and
// can be reopened any time from the cart icon / mobile order bar.
// Two clear boxes as requested: what's already in the order, and a
// "+" tile to keep adding — nothing forces the customer to leave the
// page and go hunt for a separate cart page.
export default function CartDrawer() {
  const { cart, subtotal, itemCount, isDrawerOpen, closeDrawer } = useCart()
  const navigate = useNavigate()

  if (!isDrawerOpen) return null

  const handlePlaceOrder = () => {
    closeDrawer()
    navigate('/checkout')
  }

  const handleAddMore = () => {
    closeDrawer()
    navigate('/menu')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center sm:justify-center">
      <div className="absolute inset-0 bg-charcoal-950/70 backdrop-blur-sm" onClick={closeDrawer} />

      <div className="relative w-full sm:max-w-md bg-charcoal-900 border border-charcoal-700 rounded-t-3xl sm:rounded-3xl max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <h2 className="font-display text-lg text-cream-50">Your Order</h2>
          <button
            onClick={closeDrawer}
            aria-label="Close"
            className="p-1.5 rounded-full text-cream-300 hover:bg-charcoal-800"
          >
            <X size={18} />
          </button>
        </div>

        {itemCount === 0 ? (
          <div className="flex flex-col items-center gap-3 text-center py-12 px-5">
            <ShoppingBag size={26} className="text-amber-500" />
            <p className="text-cream-300 text-sm">Your order is empty.</p>
          </div>
        ) : (
          <>
            {/* Box 1 — what's already been selected */}
            <div className="px-5 overflow-y-auto flex-1">
              {cart.map((line) => (
                <CartItem key={line.lineId} line={line} />
              ))}
            </div>

            {/* Box 2 — add more items, right from this same panel */}
            <div className="px-5 pt-2">
              <button
                onClick={handleAddMore}
                className="w-full flex items-center justify-center gap-2 border border-dashed border-charcoal-600 hover:border-amber-500 text-cream-300 hover:text-amber-500 rounded-2xl py-3 text-sm font-semibold transition-colors"
              >
                <Plus size={16} /> Add More Items
              </button>
            </div>

            <div className="p-5 pt-4 border-t border-charcoal-700/60 mt-3">
              <div className="flex justify-between text-sm mb-4">
                <span className="text-cream-300">Subtotal</span>
                <span className="text-amber-500 font-bold text-base">{formatCurrency(subtotal)}</span>
              </div>
              <Button size="lg" className="w-full" onClick={handlePlaceOrder}>
                Place Order
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
