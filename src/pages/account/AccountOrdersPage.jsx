import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { PackageSearch, RotateCcw } from 'lucide-react'
import { getMyOrders } from '../../services/orderService'
import { useCart } from '../../context/CartContext'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import OrderStatusBadge from '../../components/order/OrderStatusBadge'
import { formatCurrency } from '../../utils/formatCurrency'

export default function AccountOrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const { addItem } = useCart()
  const navigate = useNavigate()

  useEffect(() => {
    getMyOrders()
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoading(false))
  }, [])

  const handleReorder = (order) => {
    order.items.forEach((line) => addItem(line))
    navigate('/checkout')
  }

  if (loading) return <p className="text-cream-500 text-sm py-10">Loading…</p>

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 text-center py-16 border border-dashed border-charcoal-700 rounded-2xl">
        <PackageSearch size={26} className="text-amber-500" />
        <p className="text-cream-300 text-sm">No orders yet.</p>
        <Link to="/menu">
          <Button size="sm">Browse Menu</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {orders.map((order) => (
        <Card key={order.id} className="p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <span className="font-display text-lg text-cream-50">{order.orderNumber}</span>
              <p className="text-cream-500 text-xs mt-0.5">
                {new Date(order.createdAt).toLocaleString('en-PK')}
              </p>
            </div>
            <OrderStatusBadge status={order.status} />
          </div>

          <div className="text-sm text-cream-300 mb-3">
            {order.items.map((line) => (
              <div key={line.lineId} className="flex justify-between gap-3 py-1">
                <span>{line.quantity}× {line.name}{line.size ? ` (${line.size})` : ''}</span>
                <span className="text-cream-500 shrink-0">{formatCurrency(line.unitPrice * line.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-charcoal-700/60">
            <span className="text-amber-500 font-bold">{formatCurrency(order.total)}</span>
            <Button size="sm" variant="secondary" onClick={() => handleReorder(order)}>
              <RotateCcw size={13} /> Reorder
            </Button>
          </div>
        </Card>
      ))}
    </div>
  )
}
