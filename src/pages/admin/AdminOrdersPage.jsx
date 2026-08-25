import { useEffect, useState } from 'react'
import { PackageSearch, Lock } from 'lucide-react'
import { getAllOrders, updateOrderStatus, assignRider, ORDER_STATUSES, isStatusLocked } from '../../services/orderService'
import { getActiveRiders } from '../../services/riderService'
import { formatCurrency } from '../../utils/formatCurrency'
import Card from '../../components/ui/Card'
import OrderStatusBadge from '../../components/order/OrderStatusBadge'
import Badge from '../../components/ui/Badge'

const ORDER_TYPE_LABEL = {
  delivery: 'Delivery',
  takeaway: 'Takeaway',
  'dine-in': 'Dine In',
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([])
  const [riders, setRiders] = useState([])

  const refresh = () => getAllOrders().then(setOrders).catch(() => setOrders([]))

  useEffect(() => {
    refresh()
    getActiveRiders().then(setRiders).catch(() => setRiders([]))
  }, [])

  const handleStatusChange = async (orderId, status) => {
    try {
      await updateOrderStatus(orderId, status)
    } catch {
      // trigger blocked it (already Delivered) — just refresh to show real state
    }
    refresh()
  }

  const handleRiderChange = async (orderId, riderId) => {
    await assignRider(orderId, riderId || null)
    refresh()
  }

  return (
    <div>
      <h1 className="font-display text-2xl text-cream-50 mb-1">Orders</h1>
      <p className="text-cream-500 text-sm mb-6">{orders.length} total order{orders.length === 1 ? '' : 's'}</p>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center gap-3 text-center py-20 border border-dashed border-charcoal-700 rounded-2xl">
          <PackageSearch size={28} className="text-amber-500" />
          <p className="text-cream-300 text-sm">No orders placed yet.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {orders.map((order) => {
            const locked = isStatusLocked(order.status)
            return (
              <Card key={order.id} className="p-4 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-3">
                  <div>
                    <span className="font-display text-lg text-cream-50">{order.orderNumber}</span>
                    <p className="text-cream-500 text-xs mt-0.5 break-words">
                      {order.customerName} · {order.phone} ·{' '}
                      {new Date(order.createdAt).toLocaleString('en-PK')}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="neutral">
                      {ORDER_TYPE_LABEL[order.orderType] || 'Delivery'}
                      {order.orderType === 'dine-in' ? ` · Table ${order.tableNumber}` : ''}
                    </Badge>
                    <OrderStatusBadge status={order.status} />
                    {locked ? (
                      <span className="flex items-center gap-1.5 bg-charcoal-800 border border-charcoal-700 rounded-full px-3 py-1.5 text-xs text-cream-500">
                        <Lock size={12} /> Locked
                      </span>
                    ) : (
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        className="bg-charcoal-800 border border-charcoal-700 rounded-full px-3 py-1.5 text-xs text-cream-100 focus:border-amber-500 outline-none"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                <div className="text-sm text-cream-300 mb-2">
                  {order.items.map((line) => (
                    <div key={line.lineId} className="flex justify-between gap-3 py-1">
                      <span className="min-w-0">{line.quantity}× {line.name}{line.size ? ` (${line.size})` : ''}</span>
                      <span className="text-cream-500 shrink-0">{formatCurrency(line.unitPrice * line.quantity)}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-1 text-xs text-cream-500 pt-2 border-t border-charcoal-700/60">
                  {order.orderType === 'delivery' && (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-cream-300">Address:</span>
                      <span className="break-words">{order.address}</span>
                    </div>
                  )}
                  {order.orderType === 'takeaway' && (
                    <span className="font-semibold text-cream-300">Takeaway — no address needed.</span>
                  )}
                  {order.orderType === 'dine-in' && (
                    <span className="font-semibold text-cream-300">
                      Dine In — serve to Table {order.tableNumber} ·{' '}
                      {order.serviceType === 'waiter' ? 'Waiter Service' : 'Self Service'}
                      {order.serviceType === 'waiter' && order.waiterCharge > 0
                        ? ` (+${formatCurrency(order.waiterCharge)})`
                        : ''}
                    </span>
                  )}

                  {order.orderType === 'delivery' && (
                    <div className="flex items-center gap-2 mt-1">
                      <span className="font-semibold text-cream-300 shrink-0">Rider:</span>
                      <select
                        value={order.riderId || ''}
                        onChange={(e) => handleRiderChange(order.id, e.target.value)}
                        disabled={locked}
                        className="bg-charcoal-800 border border-charcoal-700 rounded-full px-3 py-1 text-xs text-cream-100 focus:border-amber-500 outline-none disabled:opacity-50"
                      >
                        <option value="">Unassigned</option>
                        {riders.map((r) => (
                          <option key={r.id} value={r.id}>{r.name}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
                {order.notes && (
                  <div className="text-xs text-cream-500 mt-1">
                    <span className="font-semibold text-cream-300">Notes:</span> {order.notes}
                  </div>
                )}

                <div className="flex justify-between text-sm font-bold pt-3 mt-2 border-t border-charcoal-700/60">
                  <span className="text-cream-50">Total</span>
                  <span className="text-amber-500">{formatCurrency(order.total)}</span>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
