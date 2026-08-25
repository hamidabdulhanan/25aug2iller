import { useState } from 'react'
import { findActiveCoupon } from '../../services/couponService'
import { formatCurrency } from '../../utils/formatCurrency'
import Button from '../ui/Button'

export default function CouponInput({ subtotal, onApply, appliedCoupon }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)

  const handleApply = async () => {
    setError('')
    if (!code.trim()) return
    setChecking(true)
    try {
      const coupon = await findActiveCoupon(code)
      if (!coupon) {
        setError('Invalid or expired coupon code.')
        return
      }
      if (subtotal < coupon.minimumOrder) {
        setError(`Minimum order of ${formatCurrency(coupon.minimumOrder)} required.`)
        return
      }
      onApply(coupon)
    } catch {
      setError('Could not check the coupon right now — try again.')
    } finally {
      setChecking(false)
    }
  }

  if (appliedCoupon) {
    return (
      <div className="flex items-center justify-between bg-success-100/10 border border-success-500/30 rounded-xl px-4 py-3">
        <span className="text-success-500 text-sm font-semibold">
          {appliedCoupon.code} applied
        </span>
        <button
          onClick={() => onApply(null)}
          className="text-cream-500 text-xs hover:text-cream-100"
        >
          Remove
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="flex gap-2">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Coupon code"
          className="flex-1 bg-charcoal-800 border border-charcoal-700 rounded-full px-4 py-2.5 text-sm text-cream-100 placeholder:text-cream-500 focus:border-amber-500 outline-none"
        />
        <Button variant="secondary" size="sm" onClick={handleApply} disabled={checking}>
          {checking ? 'Checking...' : 'Apply'}
        </Button>
      </div>
      {error && <p className="text-error-500 text-xs mt-2">{error}</p>}
    </div>
  )
}
