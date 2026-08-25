// Customer reviews live in Supabase (table: reviews), tied to a
// specific delivered order. Customers submit through the secure
// submit_review_public() RPC (order number + phone must match a
// Delivered order — same pattern as order tracking). Admin can
// approve/hide/delete at /admin/reviews.

import { supabase } from '../lib/supabaseClient'

const fromRow = (row) => ({
  id: row.id,
  orderId: row.order_id,
  customerName: row.customer_name,
  rating: row.rating,
  review: row.review,
  approved: row.approved,
  createdAt: row.created_at,
})

export const getApprovedReviews = async () => {
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('approved', true)
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data || []).map(fromRow)
}

export const submitReview = async ({ orderNumber, phone, rating, review }) => {
  const { data, error } = await supabase.rpc('submit_review_public', {
    p_order_number: orderNumber,
    p_phone: phone,
    p_rating: rating,
    p_review: review,
  })
  if (error) throw error
  return data && data.length > 0 ? fromRow(data[0]) : null
}

// Admin only — RLS requires a signed-in session for this to return rows.
export const getAllReviews = async () => {
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data || []).map(fromRow)
}

export const setReviewApproved = async (id, approved) => {
  const { error } = await supabase.from('reviews').update({ approved }).eq('id', id)
  if (error) throw error
}

export const deleteReview = async (id) => {
  const { error } = await supabase.from('reviews').delete().eq('id', id)
  if (error) throw error
}
