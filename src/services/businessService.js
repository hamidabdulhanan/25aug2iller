// Business profile (name, phone, WhatsApp, social links, map
// coordinates) lives in Supabase (app_settings key: business_profile,
// a single JSON object). Editable at /admin/settings; read by the
// header, footer, contact page, WhatsApp button, and location map.

import { supabase } from '../lib/supabaseClient'

const DEFAULTS = {
  name: '',
  phone: '',
  whatsappNumber: '',
  facebook: '',
  instagram: '',
  tiktok: '',
  latitude: null,
  longitude: null,
}

export const getBusinessProfile = async () => {
  const { data, error } = await supabase
    .from('app_settings')
    .select('value')
    .eq('key', 'business_profile')
    .maybeSingle()
  if (error) throw error
  return { ...DEFAULTS, ...(data?.value || {}) }
}

export const setBusinessProfile = async (profile) => {
  const { error } = await supabase
    .from('app_settings')
    .upsert({ key: 'business_profile', value: { ...DEFAULTS, ...profile } })
  if (error) throw error
}

export const mapEmbedUrl = (latitude, longitude) =>
  latitude && longitude ? `https://www.google.com/maps?q=${latitude},${longitude}&output=embed` : null
