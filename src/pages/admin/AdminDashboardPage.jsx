import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, ClipboardList, XCircle, UtensilsCrossed, Bike, ShoppingBag } from 'lucide-react'
import { getOrdersBetween } from '../../services/orderService'
import { getAllRiders } from '../../services/riderService'
import Card from '../../components/ui/Card'
import { formatCurrency } from '../../utils/formatCurrency'

const startOfDay = (d) => {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}
const endOfDay = (d) => {
  const x = new Date(d)
  x.setHours(23, 59, 59, 999)
  return x
}
const toKey = (d) => d.toISOString().slice(0, 10)

function summarize(orders) {
  const s = {
    total: orders.length,
    cancelled: 0,
    dineIn: 0,
    delivery: 0,
    takeaway: 0,
    delivered: 0,
    revenue: 0,
    byRider: {},
  }
  for (const o of orders) {
    if (o.status === 'Cancelled') s.cancelled++
    if (o.status === 'Delivered') {
      s.delivered++
      s.revenue += o.total
    }
    if (o.orderType === 'dine-in') s.dineIn++
    if (o.orderType === 'delivery') s.delivery++
    if (o.orderType === 'takeaway') s.takeaway++
    if (o.orderType === 'delivery' && o.status === 'Delivered' && o.riderId) {
      s.byRider[o.riderId] = (s.byRider[o.riderId] || 0) + 1
    }
  }
  return s
}

function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <Card className="p-4 flex items-center gap-3">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${accent || 'bg-amber-500/10 text-amber-500'}`}>
        <Icon size={18} />
      </div>
      <div className="min-w-0">
        <p className="text-cream-500 text-xs">{label}</p>
        <p className="text-cream-50 font-display text-xl leading-tight">{value}</p>
      </div>
    </Card>
  )
}

export default function AdminDashboardPage() {
  const [todayOrders, setTodayOrders] = useState([])
  const [riders, setRiders] = useState([])
  const [monthCursor, setMonthCursor] = useState(() => startOfDay(new Date()))
  const [selectedDate, setSelectedDate] = useState(() => startOfDay(new Date()))
  const [selectedOrders, setSelectedOrders] = useState([])
  const [loadingDay, setLoadingDay] = useState(false)

  useEffect(() => {
    const now = new Date()
    getOrdersBetween(startOfDay(now).toISOString(), new Date(endOfDay(now).getTime() + 1).toISOString())
      .then(setTodayOrders)
      .catch(() => setTodayOrders([]))
    getAllRiders().then(setRiders).catch(() => setRiders([]))
  }, [])

  useEffect(() => {
    setLoadingDay(true)
    getOrdersBetween(
      startOfDay(selectedDate).toISOString(),
      new Date(endOfDay(selectedDate).getTime() + 1).toISOString()
    )
      .then(setSelectedOrders)
      .catch(() => setSelectedOrders([]))
      .finally(() => setLoadingDay(false))
  }, [selectedDate])

  const todayStats = useMemo(() => summarize(todayOrders), [todayOrders])
  const dayStats = useMemo(() => summarize(selectedOrders), [selectedOrders])
  const riderName = (id) => riders.find((r) => r.id === id)?.name || 'Unknown Rider'

  const calendarDays = useMemo(() => {
    const year = monthCursor.getFullYear()
    const month = monthCursor.getMonth()
    const firstDay = new Date(year, month, 1)
    const startWeekday = firstDay.getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const cells = []
    for (let i = 0; i < startWeekday; i++) cells.push(null)
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d))
    return cells
  }, [monthCursor])

  const monthLabel = monthCursor.toLocaleDateString('en-PK', { month: 'long', year: 'numeric' })
  const todayKey = toKey(startOfDay(new Date()))

  return (
    <div>
      <h1 className="font-display text-2xl text-cream-50 mb-1">Dashboard</h1>
      <p className="text-cream-500 text-sm mb-6">Today's overview and per-day order history.</p>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
        <StatCard icon={ClipboardList} label="Orders Today" value={todayStats.total} />
        <StatCard icon={XCircle} label="Cancelled" value={todayStats.cancelled} accent="bg-error-100 text-error-500" />
        <StatCard icon={UtensilsCrossed} label="Dine In" value={todayStats.dineIn} />
        <StatCard icon={Bike} label="Delivery" value={todayStats.delivery} />
        <StatCard icon={ShoppingBag} label="Takeaway" value={todayStats.takeaway} />
        <StatCard
          icon={ClipboardList}
          label="Revenue (Delivered)"
          value={formatCurrency(todayStats.revenue)}
          accent="bg-success-100 text-success-500"
        />
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        <Card className="p-4 sm:p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setMonthCursor(new Date(monthCursor.getFullYear(), monthCursor.getMonth() - 1, 1))}
              className="p-1.5 rounded-lg text-cream-300 hover:bg-charcoal-800"
              aria-label="Previous month"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-cream-50 font-semibold text-sm">{monthLabel}</span>
            <button
              onClick={() => setMonthCursor(new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 1))}
              className="p-1.5 rounded-lg text-cream-300 hover:bg-charcoal-800"
              aria-label="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-cream-500 mb-1">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <span key={i}>{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, i) => {
              if (!day) return <div key={i} />
              const key = toKey(day)
              const isSelected = key === toKey(selectedDate)
              const isToday = key === todayKey
              return (
                <button
                  key={i}
                  onClick={() => setSelectedDate(startOfDay(day))}
                  className={`aspect-square rounded-lg text-xs font-medium flex items-center justify-center transition-colors ${
                    isSelected
                      ? 'bg-amber-500 text-charcoal-950'
                      : isToday
                      ? 'border border-amber-500 text-amber-500'
                      : 'text-cream-300 hover:bg-charcoal-800'
                  }`}
                >
                  {day.getDate()}
                </button>
              )
            })}
          </div>
        </Card>

        <Card className="p-4 sm:p-5 lg:col-span-3">
          <h2 className="text-cream-50 font-semibold mb-1">
            {selectedDate.toLocaleDateString('en-PK', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </h2>
          {loadingDay ? (
            <p className="text-cream-500 text-sm py-8">Loading…</p>
          ) : selectedOrders.length === 0 ? (
            <p className="text-cream-500 text-sm py-8">No orders on this day.</p>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4 mb-5 text-sm">
                <div>
                  <p className="text-cream-500 text-xs">Total Orders</p>
                  <p className="text-cream-50 font-semibold">{dayStats.total}</p>
                </div>
                <div>
                  <p className="text-cream-500 text-xs">Cancelled</p>
                  <p className="text-error-500 font-semibold">{dayStats.cancelled}</p>
                </div>
                <div>
                  <p className="text-cream-500 text-xs">Dine In</p>
                  <p className="text-cream-50 font-semibold">{dayStats.dineIn}</p>
                </div>
                <div>
                  <p className="text-cream-500 text-xs">Delivery</p>
                  <p className="text-cream-50 font-semibold">{dayStats.delivery}</p>
                </div>
                <div>
                  <p className="text-cream-500 text-xs">Takeaway</p>
                  <p className="text-cream-50 font-semibold">{dayStats.takeaway}</p>
                </div>
                <div>
                  <p className="text-cream-500 text-xs">Revenue (Delivered)</p>
                  <p className="text-success-500 font-semibold">{formatCurrency(dayStats.revenue)}</p>
                </div>
              </div>

              <h3 className="text-cream-100 text-sm font-semibold mb-2">Orders Completed Per Rider</h3>
              {Object.keys(dayStats.byRider).length === 0 ? (
                <p className="text-cream-500 text-xs">No delivery orders completed by a rider this day.</p>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {Object.entries(dayStats.byRider)
                    .sort((a, b) => b[1] - a[1])
                    .map(([riderId, count]) => (
                      <div key={riderId} className="flex justify-between text-sm bg-charcoal-800 rounded-lg px-3 py-2">
                        <span className="text-cream-100">{riderName(riderId)}</span>
                        <span className="text-amber-500 font-semibold">{count} order{count === 1 ? '' : 's'}</span>
                      </div>
                    ))}
                </div>
              )}
            </>
          )}
        </Card>
      </div>
    </div>
  )
}
