// Delivery riders live in Supabase (table: riders). Admin manages them
// at /admin/riders and assigns one to each delivery order.

import { supabase } from '../lib/supabaseClient'

const fromRow = (row) => ({
  id: row.id,
  name: row.name,
  phone: row.phone || '',
  photo: row.photo || '',
  status: row.status,
})

export const getActiveRiders = async () => {
  const { data, error } = await supabase
    .from('riders')
    .select('*')
    .eq('status', 'active')
    .order('name', { ascending: true })
  if (error) throw error
  return (data || []).map(fromRow)
}

export const getAllRiders = async () => {
  const { data, error } = await supabase.from('riders').select('*').order('name', { ascending: true })
  if (error) throw error
  return (data || []).map(fromRow)
}

export const addRider = async ({ name, phone, photo }) => {
  const { data, error } = await supabase.from('riders').insert({ name, phone, photo }).select().single()
  if (error) throw error
  return fromRow(data)
}

export const updateRider = async (id, updates) => {
  const { data, error } = await supabase
    .from('riders')
    .update({ name: updates.name, phone: updates.phone, photo: updates.photo, status: updates.status })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return fromRow(data)
}

export const deleteRider = async (id) => {
  const { error } = await supabase.from('riders').delete().eq('id', id)
  if (error) throw error
}
