// Simple key/value app settings (table: app_settings). Currently just
// the waiter-service surcharge, editable by the admin at /admin/settings
// and read by the checkout page.

import { supabase } from '../lib/supabaseClient'

export const getWaiterCharge = async () => {
  const { data, error } = await supabase
    .from('app_settings')
    .select('value')
    .eq('key', 'waiter_charge')
    .maybeSingle()
  if (error) throw error
  return data ? Number(data.value) : 0
}

export const setWaiterCharge = async (amount) => {
  const { error } = await supabase
    .from('app_settings')
    .upsert({ key: 'waiter_charge', value: Number(amount) })
  if (error) throw error
}

export const getShopLogo = async () => {
  const { data, error } = await supabase
    .from('app_settings')
    .select('value')
    .eq('key', 'shop_logo')
    .maybeSingle()
  if (error) throw error
  return data ? String(data.value || '') : ''
}

export const setShopLogo = async (url) => {
  const { error } = await supabase
    .from('app_settings')
    .upsert({ key: 'shop_logo', value: url || '' })
  if (error) throw error
}
