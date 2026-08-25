import { useEffect, useState } from 'react'
import { Plus, Trash2, Bike } from 'lucide-react'
import { getAllRiders, addRider, updateRider, deleteRider } from '../../services/riderService'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import ImageWithFallback from '../../components/ui/ImageWithFallback'
import ImageUploader from '../../components/admin/ImageUploader'

const EMPTY_FORM = { name: '', phone: '', photo: '' }

export default function AdminRidersPage() {
  const [riders, setRiders] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')

  const refresh = () => getAllRiders().then(setRiders).catch(() => setRiders([]))

  useEffect(() => {
    refresh()
  }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.name.trim()) {
      setError('Enter a rider name.')
      return
    }
    try {
      await addRider({ name: form.name.trim(), phone: form.phone.trim(), photo: form.photo })
      setForm(EMPTY_FORM)
      refresh()
    } catch {
      setError('Could not add rider — please try again.')
    }
  }

  const toggleStatus = async (rider) => {
    await updateRider(rider.id, { ...rider, status: rider.status === 'active' ? 'inactive' : 'active' })
    refresh()
  }

  const handleDelete = async (id) => {
    await deleteRider(id)
    refresh()
  }

  return (
    <div>
      <h1 className="font-display text-2xl text-cream-50 mb-1">Delivery Riders</h1>
      <p className="text-cream-500 text-sm mb-6">
        Assign riders to delivery orders from the Orders page, and see who completed what on the
        Dashboard.
      </p>

      <Card className="p-5 mb-6">
        <form onSubmit={handleAdd} className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Rider name"
              className="flex-1 bg-charcoal-900 border border-charcoal-700 rounded-full px-4 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
            />
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="Phone (optional)"
              className="flex-1 bg-charcoal-900 border border-charcoal-700 rounded-full px-4 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
            />
          </div>
          <ImageUploader
            value={form.photo}
            onChange={(url) => setForm({ ...form, photo: url })}
            folder="riders"
            label="Photo (optional)"
          />
          <Button type="submit" className="self-start">
            <Plus size={16} /> Add Rider
          </Button>
        </form>
        {error && <p className="text-error-500 text-xs mt-3">{error}</p>}
      </Card>

      {riders.length === 0 ? (
        <div className="flex flex-col items-center gap-3 text-center py-16 border border-dashed border-charcoal-700 rounded-2xl">
          <Bike size={26} className="text-amber-500" />
          <p className="text-cream-300 text-sm">No riders added yet.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {riders.map((rider) => (
            <Card key={rider.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-charcoal-700 shrink-0">
                  <ImageWithFallback src={rider.photo} alt={rider.name} className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="text-cream-50 font-semibold text-sm">{rider.name}</p>
                  {rider.phone && <p className="text-cream-500 text-xs mt-0.5">{rider.phone}</p>}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => toggleStatus(rider)}>
                  <Badge variant={rider.status === 'active' ? 'success' : 'neutral'}>{rider.status}</Badge>
                </button>
                <button
                  onClick={() => handleDelete(rider.id)}
                  aria-label={`Remove ${rider.name}`}
                  className="text-cream-500 hover:text-error-500"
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