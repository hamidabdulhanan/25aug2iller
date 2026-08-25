import { formatCurrency } from '../../utils/formatCurrency'

export default function AddonsSelector({ toppings, selectedIds, onToggle }) {
  return (
    <div>
      <h3 className="text-cream-100 font-semibold text-sm mb-3">Add-ons</h3>
      <div className="grid sm:grid-cols-2 gap-2">
        {toppings.map((topping) => {
          const checked = selectedIds.includes(topping.id)
          return (
            <label
              key={topping.id}
              className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 cursor-pointer transition-colors ${
                checked ? 'border-amber-500 bg-amber-500/10' : 'border-charcoal-700 hover:border-charcoal-600'
              }`}
            >
              <span className="flex items-center gap-2 text-sm text-cream-100">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggle(topping)}
                  className="accent-amber-500 w-4 h-4"
                />
                {topping.name}
              </span>
              <span className="text-xs text-cream-500">+{formatCurrency(topping.price)}</span>
            </label>
          )
        })}
      </div>
    </div>
  )
}
