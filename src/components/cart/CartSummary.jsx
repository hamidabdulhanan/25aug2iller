import { formatCurrency } from '../../utils/formatCurrency'

export default function CartSummary({ subtotal, discount = 0, deliveryFee = 0, extraCharge = 0, extraLabel }) {
  const total = subtotal - discount + deliveryFee + extraCharge

  return (
    <div className="flex flex-col gap-2.5 text-sm">
      <div className="flex justify-between text-cream-300">
        <span>Subtotal</span>
        <span>{formatCurrency(subtotal)}</span>
      </div>
      {discount > 0 && (
        <div className="flex justify-between text-success-500">
          <span>Discount</span>
          <span>-{formatCurrency(discount)}</span>
        </div>
      )}
      {extraCharge > 0 && (
        <div className="flex justify-between text-cream-300">
          <span>{extraLabel || 'Extra Charge'}</span>
          <span>{formatCurrency(extraCharge)}</span>
        </div>
      )}
      <div className="flex justify-between text-cream-300">
        <span>Delivery Fee</span>
        <span>{deliveryFee === 0 ? 'Free' : formatCurrency(deliveryFee)}</span>
      </div>
      <div className="flex justify-between text-cream-50 font-bold text-base pt-2.5 border-t border-charcoal-700/60">
        <span>Total</span>
        <span className="text-amber-500">{formatCurrency(total)}</span>
      </div>
    </div>
  )
}
