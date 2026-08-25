import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, BellRing, X } from 'lucide-react'
import SEO from '../components/seo/SEO'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import OrderStatusBadge from '../components/order/OrderStatusBadge'
import OrderTracker from '../components/order/OrderTracker'
import ReviewForm from '../components/order/ReviewForm'
import { findOrder } from '../services/orderService'
import { useOrderStatusAlert } from '../hooks/useOrderStatusAlert'
import { formatCurrency } from '../utils/formatCurrency'

export default function OrderTrackingPage() {
  const [params] = useSearchParams()
  const [orderNumber, setOrderNumber] = useState(params.get('order') || '')
  const [phone, setPhone] = useState(params.get('phone') || '')
  const [order, setOrder] = useState(null)
  const [searched, setSearched] = useState(false)
  const [searching, setSearching] = useState(false)
  const { alert, dismissAlert } = useOrderStatusAlert(order, setOrder)

  const handleSearch = async (e) => {
    e.preventDefault()
    setSearching(true)
    try {
      const found = await findOrder({ orderNumber, phone })
      setOrder(found)
    } catch {
      setOrder(null)
    } finally {
      setSearching(false)
      setSearched(true)
    }
  }

  return (
    <>
      <SEO title="Track Order" description="Track your pizza order in real time." path="/track-order" />

      {alert && (
        <div className="fixed top-20 inset-x-0 z-50 flex justify-center px-4">
          <div className="flex items-center gap-3 bg-amber-500 text-charcoal-950 rounded-full pl-4 pr-2 py-2 shadow-lg max-w-md">
            <BellRing size={16} className="shrink-0" />
            <span className="text-sm font-semibold">{alert}</span>
            <button onClick={dismissAlert} className="p-1 rounded-full hover:bg-charcoal-950/10 shrink-0">
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      <div className="max-w-xl mx-auto px-4 sm:px-6 py-14">
        <h1 className="font-display text-3xl text-cream-50 mb-2">Track Your Order</h1>
        <p className="text-cream-500 mb-8 text-sm">
          Enter your order number and phone number to see live status. Keep this tab open and
          we'll ring you the moment it's ready.
        </p>

        <form onSubmit={handleSearch} className="flex flex-col gap-4 mb-10">
          <input
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="Order Number (e.g. PZ-1234567890)"
            required
            className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-100 focus:border-amber-500 outline-none"
          />
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone Number"
            required
            className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-100 focus:border-amber-500 outline-none"
          />
          <Button type="submit" size="lg" disabled={searching}>
            <Search size={16} /> {searching ? 'Searching...' : 'Track Order'}
          </Button>
        </form>

        {searched && !order && (
          <p className="text-error-500 text-sm text-center">
            No matching order found — double-check the order number and phone.
          </p>
        )}

        {order && (
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <span className="font-display text-lg text-cream-50">{order.orderNumber}</span>
              <OrderStatusBadge status={order.status} />
            </div>
            <OrderTracker status={order.status} />
            <div className="flex justify-between text-sm pt-2 border-t border-charcoal-700/60">
              <span className="text-cream-500">Total</span>
              <span className="text-amber-500 font-semibold">{formatCurrency(order.total)}</span>
            </div>
          </Card>
        )}

        {order && order.status === 'Delivered' && (
          <div className="mt-6">
            <ReviewForm orderNumber={order.orderNumber} phone={phone} />
          </div>
        )}
      </div>
    </>
  )
}
