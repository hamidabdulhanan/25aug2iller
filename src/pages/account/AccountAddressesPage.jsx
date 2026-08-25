import { useEffect, useState } from 'react'
import { Plus, Trash2, MapPin, Star } from 'lucide-react'
import { getMyAddresses, addAddress, deleteAddress, setDefaultAddress } from '../../services/addressService'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'

export default function AccountAddressesPage() {
  const [addresses, setAddresses] = useState([])
  const [form, setForm] = useState({ label: 'Home', address: '' })
  const [error, setError] = useState('')

  const refresh = () => getMyAddresses().then(setAddresses).catch(() => setAddresses([]))

  useEffect(() => {
    refresh()
  }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.address.trim()) return
    try {
      await addAddress({ label: form.label, address: form.address.trim(), isDefault: addresses.length === 0 })
      setForm({ label: 'Home', address: '' })
      refresh()
    } catch {
      setError('Could not save address — please try again.')
    }
  }

  const handleDelete = async (id) => {
    await deleteAddress(id)
    refresh()
  }

  const handleSetDefault = async (id) => {
    await setDefaultAddress(id)
    refresh()
  }

  return (
    <div>
      <Card className="p-5 mb-6">
        <h2 className="text-cream-50 font-semibold mb-4">Add Address</h2>
        <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-3">
          <select
            value={form.label}
            onChange={(e) => setForm({ ...form, label: e.target.value })}
            className="bg-charcoal-900 border border-charcoal-700 rounded-full px-4 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
          >
            <option value="Home">Home</option>
            <option value="Office">Office</option>
            <option value="Other">Other</option>
          </select>
          <input
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="Full address"
            className="flex-1 bg-charcoal-900 border border-charcoal-700 rounded-full px-4 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
          />
          <Button type="submit" className="shrink-0">
            <Plus size={16} /> Add
          </Button>
        </form>
        {error && <p className="text-error-500 text-xs mt-3">{error}</p>}
      </Card>

      {addresses.length === 0 ? (
        <div className="flex flex-col items-center gap-3 text-center py-16 border border-dashed border-charcoal-700 rounded-2xl">
          <MapPin size={26} className="text-amber-500" />
          <p className="text-cream-300 text-sm">No saved addresses yet.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {addresses.map((addr) => (
            <Card key={addr.id} className="p-4 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <MapPin size={16} className="text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-cream-50 font-semibold text-sm">{addr.label}</span>
                    {addr.isDefault && <Badge variant="success">Default</Badge>}
                  </div>
                  <p className="text-cream-300 text-sm mt-0.5">{addr.address}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {!addr.isDefault && (
                  <button
                    onClick={() => handleSetDefault(addr.id)}
                    className="text-cream-500 hover:text-amber-500"
                    aria-label="Set as default"
                  >
                    <Star size={14} />
                  </button>
                )}
                <button
                  onClick={() => handleDelete(addr.id)}
                  className="text-cream-500 hover:text-error-500"
                  aria-label="Delete"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}