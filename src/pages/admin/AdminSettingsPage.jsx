import { useEffect, useState } from 'react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import ImageUploader from '../../components/admin/ImageUploader'
import { getWaiterCharge, setWaiterCharge, getShopLogo, setShopLogo } from '../../services/settingsService'
import { getBusinessProfile, setBusinessProfile, mapEmbedUrl } from '../../services/businessService'

export default function AdminSettingsPage() {
  const [charge, setCharge] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const [logo, setLogo] = useState('')
  const [logoSaved, setLogoSaved] = useState(false)

  const [profile, setProfile] = useState(null)
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileSaved, setProfileSaved] = useState(false)

  useEffect(() => {
    getWaiterCharge()
      .then((v) => setCharge(String(v)))
      .finally(() => setLoading(false))
    getShopLogo().then(setLogo).catch(() => setLogo(''))
    getBusinessProfile().then(setProfile).catch(() => setProfile({}))
  }, [])

  const handleLogoChange = async (url) => {
    setLogo(url)
    setLogoSaved(false)
    await setShopLogo(url)
    setLogoSaved(true)
  }

  const setField = (field) => (e) => {
    setProfile({ ...profile, [field]: e.target.value })
    setProfileSaved(false)
  }

  const handleProfileSave = async (e) => {
    e.preventDefault()
    setProfileSaving(true)
    setProfileSaved(false)
    try {
      await setBusinessProfile({
        ...profile,
        latitude: profile.latitude ? Number(profile.latitude) : null,
        longitude: profile.longitude ? Number(profile.longitude) : null,
      })
      setProfileSaved(true)
    } finally {
      setProfileSaving(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setSaved(false)
    try {
      await setWaiterCharge(Number(charge) || 0)
      setSaved(true)
    } finally {
      setSaving(false)
    }
  }

  const previewMap = profile && mapEmbedUrl(profile.latitude, profile.longitude)

  return (
    <div>
      <h1 className="font-display text-2xl text-cream-50 mb-1">Settings</h1>
      <p className="text-cream-500 text-sm mb-6">Site-wide configuration.</p>

      <Card className="p-5 max-w-lg mb-6">
        <h2 className="text-cream-50 font-semibold mb-1">Business Profile</h2>
        <p className="text-cream-500 text-xs mb-4">
          Shown across the site — header, footer, contact page, WhatsApp button, and the location
          map.
        </p>
        {!profile ? (
          <p className="text-cream-500 text-sm">Loading…</p>
        ) : (
          <form onSubmit={handleProfileSave} className="flex flex-col gap-4">
            <div>
              <label className="text-cream-100 text-sm font-medium mb-1.5 block">Business Name</label>
              <input
                value={profile.name || ''}
                onChange={setField('name')}
                placeholder="e.g. Bhara Kahu Pizza Co."
                className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-cream-100 text-sm font-medium mb-1.5 block">Contact Phone</label>
                <input
                  value={profile.phone || ''}
                  onChange={setField('phone')}
                  placeholder="0330-9999005"
                  className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
                />
              </div>
              <div>
                <label className="text-cream-100 text-sm font-medium mb-1.5 block">
                  WhatsApp Number <span className="text-cream-500 font-normal">(intl. format, no +)</span>
                </label>
                <input
                  value={profile.whatsappNumber || ''}
                  onChange={setField('whatsappNumber')}
                  placeholder="923001234567"
                  className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
                />
                <p className="text-cream-500 text-[11px] mt-1">
                  Used by the WhatsApp chat button on every page.
                </p>
              </div>
            </div>

            <div>
              <span className="text-cream-100 text-sm font-medium mb-1.5 block">Social Media Links</span>
              <div className="flex flex-col gap-2.5">
                <input
                  value={profile.facebook || ''}
                  onChange={setField('facebook')}
                  placeholder="Facebook page URL"
                  className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
                />
                <input
                  value={profile.instagram || ''}
                  onChange={setField('instagram')}
                  placeholder="Instagram profile URL"
                  className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
                />
                <input
                  value={profile.tiktok || ''}
                  onChange={setField('tiktok')}
                  placeholder="TikTok profile URL"
                  className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
                />
              </div>
            </div>

            <div>
              <span className="text-cream-100 text-sm font-medium mb-1.5 block">Shop Location</span>
              <div className="grid grid-cols-2 gap-3">
                <input
                  value={profile.latitude ?? ''}
                  onChange={setField('latitude')}
                  type="number"
                  step="any"
                  placeholder="Latitude (e.g. 33.7877)"
                  className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
                />
                <input
                  value={profile.longitude ?? ''}
                  onChange={setField('longitude')}
                  type="number"
                  step="any"
                  placeholder="Longitude (e.g. 73.1815)"
                  className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
                />
              </div>
              <p className="text-cream-500 text-[11px] mt-1.5">
                Find these by right-clicking your shop's exact spot on Google Maps and copying the
                two numbers shown. Powers the live map on the Contact page and Home page.
              </p>
              {previewMap && (
                <div className="mt-3 rounded-xl overflow-hidden border border-charcoal-700 aspect-video">
                  <iframe title="Location preview" src={previewMap} className="w-full h-full" loading="lazy" />
                </div>
              )}
            </div>

            <Button type="submit" disabled={profileSaving} className="self-start">
              {profileSaving ? 'Saving...' : 'Save Business Profile'}
            </Button>
            {profileSaved && <p className="text-success-500 text-xs">Saved — live across the site now.</p>}
          </form>
        )}
      </Card>

      <Card className="p-5 max-w-md mb-6">
        <h2 className="text-cream-50 font-semibold mb-1">Shop Logo</h2>
        <p className="text-cream-500 text-xs mb-4">
          Shown in the site header in place of the text name. Upload a square-ish image for best results.
        </p>
        <ImageUploader value={logo} onChange={handleLogoChange} folder="logo" label="Logo" />
        {logoSaved && <p className="text-success-500 text-xs mt-3">Saved — live across the site now.</p>}
      </Card>

      <Card className="p-5 max-w-md">
        <h2 className="text-cream-50 font-semibold mb-1">Dine-In Waiter Service Charge</h2>
        <p className="text-cream-500 text-xs mb-4">
          Extra amount added to the bill when a dine-in customer chooses "Waiter Service" instead
          of "Self Service" at checkout.
        </p>
        {loading ? (
          <p className="text-cream-500 text-sm">Loading…</p>
        ) : (
          <form onSubmit={handleSave} className="flex items-end gap-3">
            <div className="flex-1">
              <label htmlFor="waiterCharge" className="text-cream-100 text-sm font-medium mb-1.5 block">
                Amount (PKR)
              </label>
              <input
                id="waiterCharge"
                type="number"
                min="0"
                value={charge}
                onChange={(e) => {
                  setCharge(e.target.value)
                  setSaved(false)
                }}
                className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-100 focus:border-amber-500 outline-none"
              />
            </div>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </Button>
          </form>
        )}
        {saved && <p className="text-success-500 text-xs mt-3">Saved — new orders will use this charge.</p>}
      </Card>
    </div>
  )
}
