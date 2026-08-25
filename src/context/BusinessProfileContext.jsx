// Fetches the admin-editable business profile + shop logo once and
// shares it across the whole site (header, footer, contact page,
// WhatsApp button, location map) — falls back to the static config
// in src/data/business.js for any field the admin hasn't set yet.

import { createContext, useContext, useEffect, useState } from 'react'
import { business as staticBusiness } from '../data/business'
import { getBusinessProfile, mapEmbedUrl } from '../services/businessService'
import { getShopLogo } from '../services/settingsService'

const BusinessProfileContext = createContext(null)

export function BusinessProfileProvider({ children }) {
  const [profile, setProfile] = useState(null)
  const [logo, setLogo] = useState('')

  useEffect(() => {
    getBusinessProfile().then(setProfile).catch(() => setProfile({}))
    getShopLogo().then(setLogo).catch(() => setLogo(''))
  }, [])

  const merged = {
    name: profile?.name || staticBusiness.name,
    phone: profile?.phone || staticBusiness.phone,
    whatsappNumber: profile?.whatsappNumber || staticBusiness.whatsappNumber,
    facebook: profile?.facebook || staticBusiness.social.facebook,
    instagram: profile?.instagram || staticBusiness.social.instagram,
    tiktok: profile?.tiktok || staticBusiness.social.tiktok,
    latitude: profile?.latitude || staticBusiness.branch.lat,
    longitude: profile?.longitude || staticBusiness.branch.lng,
    logo,
  }
  merged.mapEmbedUrl = mapEmbedUrl(merged.latitude, merged.longitude) || staticBusiness.branch.mapEmbedUrl

  return (
    <BusinessProfileContext.Provider value={merged}>{children}</BusinessProfileContext.Provider>
  )
}

export function useBusinessProfile() {
  const ctx = useContext(BusinessProfileContext)
  if (!ctx) throw new Error('useBusinessProfile must be used within BusinessProfileProvider')
  return ctx
}
