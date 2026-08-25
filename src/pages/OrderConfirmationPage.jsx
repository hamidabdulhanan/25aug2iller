import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { CheckCircle2, MapPin, BellRing, X } from 'lucide-react'
import SEO from '../components/seo/SEO'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import OrderStatusBadge from '../components/order/OrderStatusBadge'
import ReviewForm from '../components/order/ReviewForm'
import { getOrderByNumber } from '../services/orderService'
import { useOrderStatusAlert } from '../hooks/useOrderStatusAlert'
import { formatCurrency } from '../utils/formatCurrency'

export default function OrderConfirmationPage() {
  const { orderNumber } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const { alert, dismissAlert } = useOrderStatusAlert(order, setOrder)

  useEffect(() => {
    let active = true
    getOrderByNumber(orderNumber)
      .then((found) => active && setOrder(found))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [orderNumber])

  if (loading) {
    return <p className="text-cream-500 text-center py-24">Loading…</p>
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-2xl text-cream-50 mb-3">Order not found</h1>
        <Link to="/menu" className="text-amber-500 hover:underline">
          Back to menu
        </Link>
      </div>
    )
  }

  return (
    <>
      <SEO title="Order Confirmed" description="Your order has been placed." path="/order-confirmation" />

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

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col items-center text-center gap-3 mb-10">
          <CheckCircle2 size={40} className="text-success-500" />
          <h1 className="font-display text-3xl text-cream-50">Order Confirmed!</h1>
          <p className="text-cream-500">Thanks, {order.customerName} — we're on it.</p>
        </div>

        <Card className="p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between pb-4 border-b border-charcoal-700/60">
            <span className="text-cream-500 text-sm">Order Number</span>
            <span className="font-display text-lg text-amber-500 font-semibold">
              {order.orderNumber}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-cream-500 text-sm">Status</span>
            <OrderStatusBadge status={order.status} />
          </div>

          <div>
            {order.items.map((line) => (
              <div key={line.lineId} className="flex justify-between text-sm py-1.5">
                <span className="text-cream-100">
                  {line.quantity}× {line.name}
                  {line.size ? ` (${line.size})` : ''}
                </span>
                <span className="text-cream-500">{formatCurrency(line.unitPrice * line.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="flex justify-between font-bold text-base pt-4 border-t border-charcoal-700/60">
            <span className="text-cream-50">Total</span>
            <span className="text-amber-500">{formatCurrency(order.total)}</span>
          </div>

          <div className="flex items-start gap-2 text-sm text-cream-300 pt-2">
            <MapPin size={16} className="text-amber-500 mt-0.5 shrink-0" />
            {order.orderType === 'dine-in' &&
              `Dine In — Table ${order.tableNumber} (${order.serviceType === 'waiter' ? 'Waiter Service' : 'Self Service'})`}
            {order.orderType === 'takeaway' && 'Takeaway'}
            {order.orderType === 'delivery' && order.address}
          </div>
        </Card>

        {order.status === 'Delivered' && (
          <div className="mt-6">
            <ReviewForm orderNumber={order.orderNumber} phone={order.phone} />
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 mt-8">
          <Link to={`/track-order?order=${order.orderNumber}&phone=${order.phone}`} className="flex-1">
            <Button variant="secondary" className="w-full">Track Order</Button>
          </Link>
          <Link to="/menu" className="flex-1">
            <Button className="w-full">Order Again</Button>
          </Link>
        </div>
      </div>
    </>
  )
}
