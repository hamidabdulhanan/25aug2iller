// Contact form submissions live in Supabase (table: contact_messages).
// Anyone can submit one (insert); only a signed-in admin can read them.

import { supabase } from '../lib/supabaseClient'

const fromRow = (row) => ({
  id: row.id,
  name: row.name,
  phone: row.phone,
  email: row.email || '',
  message: row.message,
  createdAt: row.created_at,
})

export const submitContactMessage = async ({ name, phone, email, message }) => {
  const { data, error } = await supabase
    .from('contact_messages')
    .insert({ name, phone, email, message })
    .select()
    .single()
  if (error) throw error
  return fromRow(data)
}

// Admin only — RLS requires a signed-in session for this to return rows.
export const getAllContactMessages = async () => {
  const { data, error } = await supabase
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data || []).map(fromRow)
}
