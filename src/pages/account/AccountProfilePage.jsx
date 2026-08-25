import { useEffect, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import { useAuth } from '../../context/AuthContext'
import { updateProfile } from '../../services/customerAuthService'

export default function AccountProfilePage() {
  const { session, profile, refreshProfile } = useAuth()
  const [form, setForm] = useState({ name: '', phone: '' })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (profile) setForm({ name: profile.name || '', phone: profile.phone || '' })
  }, [profile])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setSaved(false)
    try {
      await updateProfile(session.user.id, form)
      await refreshProfile()
      setSaved(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="p-6 max-w-lg">
      <h2 className="text-cream-50 font-semibold mb-5">Profile</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="text-cream-100 text-sm font-medium mb-1.5 block">Full Name</label>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-100 focus:border-amber-500 outline-none"
          />
        </div>
        <div>
          <label className="text-cream-100 text-sm font-medium mb-1.5 block">Phone</label>
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-100 focus:border-amber-500 outline-none"
          />
        </div>
        <div>
          <label className="text-cream-100 text-sm font-medium mb-1.5 block">Email</label>
          <input
            value={session?.user?.email || ''}
            disabled
            className="w-full bg-charcoal-900 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-500 outline-none cursor-not-allowed"
          />
        </div>
        <Button type="submit" disabled={saving} className="self-start mt-1">
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
        {saved && (
          <p className="flex items-center gap-1.5 text-success-500 text-xs">
            <CheckCircle2 size={13} /> Saved.
          </p>
        )}
      </form>
    </Card>
  )
}
