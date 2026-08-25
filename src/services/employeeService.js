// Employee accounts live in Supabase (table: profiles, role != 'customer'
// and != 'owner'). Only the Owner can see/use this — enforced both by
// the RoleGate on /admin/employees and by the database itself
// (profiles_owner_manage RLS policy + is_owner() checks).
//
// Creating a NEW login (with a password the Owner sets) always
// requires the service_role key, so that one operation goes through
// the "create-employee" Edge Function instead of a direct table
// write — see supabase/functions/create-employee/.

import { supabase } from '../lib/supabaseClient'

export const EMPLOYEE_ROLES = [
  { value: 'manager', label: 'Manager' },
  { value: 'waiter', label: 'Waiter' },
  { value: 'kitchen_staff', label: 'Kitchen Staff' },
  { value: 'cashier', label: 'Cashier' },
  { value: 'delivery_rider', label: 'Delivery Rider' },
]

const fromRow = (row) => ({
  id: row.id,
  name: row.name || '',
  phone: row.phone || '',
  role: row.role,
  status: row.status,
  createdAt: row.created_at,
})

export const getAllEmployees = async () => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .not('role', 'in', '(customer,owner)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data || []).map(fromRow)
}

export const addEmployee = async ({ name, email, phone, password, role }) => {
  const { data, error } = await supabase.functions.invoke('create-employee', {
    body: { name, email, phone, password, role },
  })
  // Edge function errors (e.g. duplicate email, bad password) come
  // back as a non-2xx response, which supabase-js surfaces via `error`
  // — but the JSON body with the real message is on error.context.
  if (error) {
    const message = data?.error || error.message || 'Could not create the employee account.'
    return { success: false, error: message }
  }
  if (data?.error) {
    return { success: false, error: data.error }
  }
  return { success: true }
}

export const updateEmployeeRole = async (id, role) => {
  const { error } = await supabase.from('profiles').update({ role }).eq('id', id)
  if (error) throw error
}

export const setEmployeeStatus = async (id, status) => {
  const { error } = await supabase.from('profiles').update({ status }).eq('id', id)
  if (error) throw error
}
