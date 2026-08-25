import { UtensilsCrossed, ShoppingBag, Bike, User, Bell } from 'lucide-react'
import { isValidTableInList } from '../../services/tableService'
import { formatCurrency } from '../../utils/formatCurrency'

const TYPES = [
  { id: 'delivery', label: 'Delivery', icon: Bike },
  { id: 'takeaway', label: 'Takeaway', icon: ShoppingBag },
  { id: 'dine-in', label: 'Dine In', icon: UtensilsCrossed },
]

export default function OrderTypeSelector({
  value,
  onChange,
  tableNumber,
  onTableChange,
  tableError,
  tables,
  serviceType,
  onServiceTypeChange,
  waiterCharge,
}) {
  return (
    <div>
      <label className="text-cream-100 text-sm font-medium mb-2 block">Order Type</label>
      <div className="grid grid-cols-3 gap-2 mb-3">
        {TYPES.map(({ id, label, icon: Icon }) => {
          const active = value === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className={`flex flex-col items-center gap-1.5 rounded-xl border px-3 py-3 transition-colors ${
                active ? 'border-amber-500 bg-amber-500/10' : 'border-charcoal-700 hover:border-charcoal-600'
              }`}
            >
              <Icon size={18} className={active ? 'text-amber-500' : 'text-cream-300'} />
              <span className={`text-xs font-semibold ${active ? 'text-amber-500' : 'text-cream-100'}`}>
                {label}
              </span>
            </button>
          )
        })}
      </div>

      {value === 'dine-in' && (
        <div className="flex flex-col gap-4">
          <div>
            <label htmlFor="table" className="text-cream-100 text-sm font-medium mb-1.5 block">
              Table Number
            </label>
            {tables.length === 0 ? (
              <p className="text-error-500 text-xs">
                Dine In isn't available right now — no tables have been configured. Please choose
                Takeaway or Delivery instead.
              </p>
            ) : (
              <>
                <input
                  id="table"
                  type="number"
                  min="1"
                  required
                  value={tableNumber}
                  onChange={(e) => onTableChange(e.target.value)}
                  placeholder={`Enter table number (1–${Math.max(...tables)})`}
                  className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-100 focus:border-amber-500 outline-none"
                />
                {tableError && <p className="text-error-500 text-xs mt-1.5">{tableError}</p>}
                {!tableError && tableNumber && isValidTableInList(tables, tableNumber) && (
                  <p className="text-success-500 text-xs mt-1.5">Table {tableNumber} confirmed.</p>
                )}
              </>
            )}
          </div>

          <div>
            <label className="text-cream-100 text-sm font-medium mb-2 block">Service</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onServiceTypeChange('self-service')}
                className={`flex flex-col items-center gap-1.5 rounded-xl border px-3 py-3 transition-colors ${
                  serviceType === 'self-service'
                    ? 'border-amber-500 bg-amber-500/10'
                    : 'border-charcoal-700 hover:border-charcoal-600'
                }`}
              >
                <User size={18} className={serviceType === 'self-service' ? 'text-amber-500' : 'text-cream-300'} />
                <span
                  className={`text-xs font-semibold ${
                    serviceType === 'self-service' ? 'text-amber-500' : 'text-cream-100'
                  }`}
                >
                  Self Service
                </span>
                <span className="text-[10px] text-cream-500">Pick up from counter</span>
              </button>
              <button
                type="button"
                onClick={() => onServiceTypeChange('waiter')}
                className={`flex flex-col items-center gap-1.5 rounded-xl border px-3 py-3 transition-colors ${
                  serviceType === 'waiter'
                    ? 'border-amber-500 bg-amber-500/10'
                    : 'border-charcoal-700 hover:border-charcoal-600'
                }`}
              >
                <Bell size={18} className={serviceType === 'waiter' ? 'text-amber-500' : 'text-cream-300'} />
                <span
                  className={`text-xs font-semibold ${
                    serviceType === 'waiter' ? 'text-amber-500' : 'text-cream-100'
                  }`}
                >
                  Waiter Service
                </span>
                <span className="text-[10px] text-cream-500">
                  +{formatCurrency(waiterCharge)} charge
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
