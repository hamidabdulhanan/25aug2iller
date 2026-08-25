// Saved delivery addresses live in Supabase (table: customer_addresses),
// scoped to the logged-in customer via RLS (auth.uid() = user_id) —
// this service never needs to filter by user itself.

import { supabase } from '../lib/supabaseClient'

const fromRow = (row) => ({
  id: row.id,
  label: row.label,
  address: row.address,
  isDefault: row.is_default,
})

export const getMyAddresses = async () => {
  const { data, error } = await supabase
    .from('customer_addresses')
    .select('*')
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: true })
  if (error) throw error
  return (data || []).map(fromRow)
}

export const addAddress = async ({ label, address, isDefault }) => {
  const { data: userData } = await supabase.auth.getUser()
  if (!userData?.user) throw new Error('Not signed in.')
  if (isDefault) {
    await supabase.from('customer_addresses').update({ is_default: false }).eq('user_id', userData.user.id)
  }
  const { data, error } = await supabase
    .from('customer_addresses')
    .insert({ user_id: userData.user.id, label, address, is_default: !!isDefault })
    .select()
    .single()
  if (error) throw error
  return fromRow(data)
}

export const deleteAddress = async (id) => {
  const { error } = await supabase.from('customer_addresses').delete().eq('id', id)
  if (error) throw error
}

export const setDefaultAddress = async (id) => {
  const { data: userData } = await supabase.auth.getUser()
  if (!userData?.user) throw new Error('Not signed in.')
  await supabase.from('customer_addresses').update({ is_default: false }).eq('user_id', userData.user.id)
  const { error } = await supabase.from('customer_addresses').update({ is_default: true }).eq('id', id)
  if (error) throw error
}
