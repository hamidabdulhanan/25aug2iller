import { Check } from 'lucide-react'
import { ORDER_STATUSES } from '../../services/orderService'

export default function OrderTracker({ status }) {
  if (status === 'Cancelled') {
    return (
      <div className="rounded-xl bg-error-100/10 border border-error-500/30 px-4 py-3 text-error-500 text-sm font-semibold">
        This order was cancelled.
      </div>
    )
  }

  const activeIndex = ORDER_STATUSES.indexOf(status)

  return (
    <div className="flex flex-col gap-0">
      {ORDER_STATUSES.filter((s) => s !== 'Cancelled').map((step, i) => {
        const done = i <= activeIndex
        const isLast = i === ORDER_STATUSES.length - 2
        return (
          <div key={step} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                  done ? 'bg-amber-500 text-charcoal-950' : 'bg-charcoal-700 text-cream-500'
                }`}
              >
                {done ? <Check size={14} /> : <span className="w-1.5 h-1.5 rounded-full bg-current" />}
              </div>
              {!isLast && (
                <div className={`w-px flex-1 min-h-8 ${done ? 'bg-amber-500' : 'bg-charcoal-700'}`} />
              )}
            </div>
            <p
              className={`text-sm pb-8 pt-0.5 font-medium ${
                done ? 'text-cream-50' : 'text-cream-500'
              }`}
            >
              {step}
            </p>
          </div>
        )
      })}
    </div>
  )
}
