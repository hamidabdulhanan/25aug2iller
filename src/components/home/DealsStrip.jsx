import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Tag } from 'lucide-react'
import { getActiveCoupons } from '../../services/couponService'
import { getItemsByCategory } from '../../services/menuService'
import { formatCurrency } from '../../utils/formatCurrency'

export default function DealsStrip() {
  const [coupons, setCoupons] = useState([])
  const [deals, setDeals] = useState([])

  useEffect(() => {
    getActiveCoupons().then(setCoupons).catch(() => setCoupons([]))
    getItemsByCategory('cat-deal-station').then(setDeals).catch(() => setDeals([]))
  }, [])

  if (deals.length === 0 && coupons.length === 0) return null

  return (
    <section className="bg-charcoal-800 border-y border-charcoal-700/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex gap-4 overflow-x-auto no-scrollbar">
        {coupons.map((coupon) => (
          <div
            key={coupon.id}
            className="flex items-center gap-2 shrink-0 bg-charcoal-900 border border-amber-500/30 rounded-full px-4 py-2"
          >
            <Tag size={14} className="text-amber-500" />
            <span className="text-sm text-cream-100">
              Use <strong className="text-amber-500">{coupon.code}</strong> for{' '}
              {coupon.discountType === 'percentage'
                ? `${coupon.discountValue}% off`
                : `${formatCurrency(coupon.discountValue)} off`}{' '}
              on orders over {formatCurrency(coupon.minimumOrder)}
            </span>
          </div>
        ))}
        {deals.map((deal) => (
          <Link
            key={deal.id}
            to={`/menu/${deal.id}`}
            className="flex items-center gap-2 shrink-0 bg-charcoal-900 border border-charcoal-700 rounded-full px-4 py-2 hover:border-amber-500/50 transition-colors"
          >
            <span className="text-sm text-cream-100">
              {deal.name} — <strong className="text-amber-500">{formatCurrency(deal.basePrice)}</strong>
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
