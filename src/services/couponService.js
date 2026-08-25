// Coupons now live in Supabase (table: coupons) instead of the static
// data/coupons.js file, so editing a row in the Table Editor takes
// effect immediately at checkout.

import { supabase } from '../lib/supabaseClient'

const fromRow = (row) => ({
  id: row.id,
  code: row.code,
  discountType: row.discount_type,
  discountValue: Number(row.discount_value),
  minimumOrder: Number(row.minimum_order),
  expiryDate: row.expiry_date,
  active: row.active,
})

export const getActiveCoupons = async () => {
  const { data, error } = await supabase.from('coupons').select('*').eq('active', true)
  if (error) throw error
  return (data || []).map(fromRow)
}

export const findActiveCoupon = async (code) => {
  const { data, error } = await supabase
    .from('coupons')
    .select('*')
    .ilike('code', code.trim())
    .eq('active', true)
    .maybeSingle()
  if (error) throw error
  if (!data) return null
  if (data.expiry_date && new Date(data.expiry_date) < new Date()) return null
  return fromRow(data)
}
