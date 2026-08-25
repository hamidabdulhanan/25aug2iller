import Button from '../ui/Button'
import OrderTypeSelector from './OrderTypeSelector'
import { isValidTableInList } from '../../services/tableService'

export default function CheckoutForm({
  form,
  onChange,
  onSubmit,
  submitting,
  tableError,
  setTableError,
  tables,
  waiterCharge,
  serviceTypeError,
}) {
  const set = (field) => (e) => onChange({ ...form, [field]: e.target.value })

  const handleOrderTypeChange = (type) => {
    onChange({ ...form, orderType: type, serviceType: type === 'dine-in' ? form.serviceType : '' })
    setTableError('')
  }

  const handleServiceTypeChange = (serviceType) => {
    onChange({ ...form, serviceType })
  }

  const handleTableChange = (value) => {
    onChange({ ...form, tableNumber: value })
    if (value && !isValidTableInList(tables, value)) {
      setTableError('Invalid table number — please check with staff or pick another order type.')
    } else {
      setTableError('')
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div>
        <label htmlFor="name" className="text-cream-100 text-sm font-medium mb-1.5 block">
          Full Name
        </label>
        <input
          id="name"
          required
          value={form.name}
          onChange={set('name')}
          className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-100 focus:border-amber-500 outline-none"
        />
      </div>
      <div>
        <label htmlFor="phone" className="text-cream-100 text-sm font-medium mb-1.5 block">
          Phone Number
        </label>
        <input
          id="phone"
          type="tel"
          required
          value={form.phone}
          onChange={set('phone')}
          placeholder="03XX-XXXXXXX"
          className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-100 focus:border-amber-500 outline-none"
        />
      </div>

      <OrderTypeSelector
        value={form.orderType}
        onChange={handleOrderTypeChange}
        tableNumber={form.tableNumber}
        onTableChange={handleTableChange}
        tableError={tableError}
        tables={tables}
        serviceType={form.serviceType}
        onServiceTypeChange={handleServiceTypeChange}
        waiterCharge={waiterCharge}
      />
      {form.orderType === 'dine-in' && serviceTypeError && (
        <p className="text-error-500 text-xs -mt-2">{serviceTypeError}</p>
      )}

      {form.orderType === 'delivery' && (
        <div>
          <label htmlFor="address" className="text-cream-100 text-sm font-medium mb-1.5 block">
            Delivery Address
          </label>
          <textarea
            id="address"
            required
            rows={3}
            value={form.address}
            onChange={set('address')}
            className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-100 focus:border-amber-500 outline-none resize-none"
          />
        </div>
      )}

      <div>
        <label htmlFor="notes" className="text-cream-100 text-sm font-medium mb-1.5 block">
          Notes <span className="text-cream-500 font-normal">(optional)</span>
        </label>
        <textarea
          id="notes"
          rows={2}
          value={form.notes}
          onChange={set('notes')}
          placeholder="E.g. less spicy, ring the bell"
          className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-100 focus:border-amber-500 outline-none resize-none"
        />
      </div>

      <div>
        <span className="text-cream-100 text-sm font-medium mb-1.5 block">Payment Method</span>
        <div className="flex items-center gap-2 bg-charcoal-800 border border-amber-500/40 rounded-xl px-4 py-3">
          <input type="radio" checked readOnly className="accent-amber-500" />
          <span className="text-sm text-cream-100">Cash On Delivery</span>
        </div>
      </div>

      <Button type="submit" size="lg" className="mt-2 w-full" disabled={submitting}>
        {submitting ? 'Placing Order...' : 'Place Order'}
      </Button>
    </form>
  )
}
