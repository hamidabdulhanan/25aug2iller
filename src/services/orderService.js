// Orders live in Supabase (tables: orders, mirrors order_items inline
// as jsonb for simplicity). Public visitors can only INSERT and can
// only look up their OWN order (via the security-definer RPC
// functions below) — RLS blocks anon SELECT on the raw table so one
// customer can never browse another customer's orders. Only a
// signed-in admin (Supabase Auth) can list/update all orders.
//
// Once an order reaches "Delivered" its status is locked — enforced
// both here (UI) and by a database trigger (belt-and-braces), see
// supabase/migration_2.sql.

import { supabase } from '../lib/supabaseClient'

const fromRow = (row) => ({
  id: row.id,
  orderNumber: row.order_number,
  customerName: row.customer_name,
  phone: row.phone,
  orderType: row.order_type,
  tableNumber: row.table_number,
  serviceType: row.service_type,
  waiterCharge: Number(row.waiter_charge || 0),
  riderId: row.rider_id,
  address: row.address || '',
  notes: row.notes || '',
  items: row.items || [],
  subtotal: Number(row.subtotal),
  discount: Number(row.discount),
  couponCode: row.coupon_code,
  total: Number(row.total),
  status: row.status,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
})

const generateOrderNumber = () => {
  const rand = Math.floor(1000 + Math.random() * 9000)
  return `PZ-${Date.now().toString().slice(-6)}${rand}`
}

export const createOrder = async ({ customer, items, subtotal, discount, total, couponCode, waiterCharge }) => {
  const { data: userData } = await supabase.auth.getUser()
  const row = {
    order_number: generateOrderNumber(),
    customer_name: customer.name,
    phone: customer.phone,
    order_type: customer.orderType || 'delivery',
    table_number: customer.orderType === 'dine-in' ? Number(customer.tableNumber) : null,
    service_type: customer.orderType === 'dine-in' ? customer.serviceType : null,
    waiter_charge: customer.orderType === 'dine-in' && customer.serviceType === 'waiter' ? waiterCharge : 0,
    address: customer.orderType === 'delivery' ? customer.address : '',
    notes: customer.notes || '',
    items,
    subtotal,
    discount,
    coupon_code: couponCode || null,
    total,
    status: 'Pending',
    // Only set when a customer is actually logged in — guest
    // checkout (no account) still works exactly as before.
    user_id: userData?.user?.id || null,
  }
  const { data, error } = await supabase.from('orders').insert(row).select().single()
  if (error) throw error
  return fromRow(data)
}

// Customer-facing lookup: order number + phone must both match.
// Goes through the find_order_public() function so the anon key can
// never SELECT the orders table directly.
export const findOrder = async ({ orderNumber, phone }) => {
  const { data, error } = await supabase.rpc('find_order_public', {
    p_order_number: orderNumber,
    p_phone: phone,
  })
  if (error) throw error
  return data && data.length > 0 ? fromRow(data[0]) : null
}

// Used right after checkout, when we already trust the order number
// (it was just generated in this browser) — no phone re-entry needed.
export const getOrderByNumber = async (orderNumber) => {
  const { data, error } = await supabase.rpc('get_order_by_number_public', {
    p_order_number: orderNumber,
  })
  if (error) throw error
  return data && data.length > 0 ? fromRow(data[0]) : null
}

// Customer dashboard — the logged-in customer's own order history.
// RLS (orders_select_own) only ever returns rows where user_id
// matches the caller, so this is safe to call with just the anon key.
export const getMyOrders = async () => {
  const { data: userData } = await supabase.auth.getUser()
  if (!userData?.user) return []
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('user_id', userData.user.id)
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data || []).map(fromRow)
}

// Admin only — RLS requires a signed-in session for this to return rows.
export const getAllOrders = async () => {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data || []).map(fromRow)
}

// Admin dashboard — all orders created within [startISO, endISO).
export const getOrdersBetween = async (startISO, endISO) => {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .gte('created_at', startISO)
    .lt('created_at', endISO)
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data || []).map(fromRow)
}

export const updateOrderStatus = async (orderId, status) => {
  const { data, error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', orderId)
    .select()
    .single()
  if (error) throw error
  return fromRow(data)
}

export const assignRider = async (orderId, riderId) => {
  const { data, error } = await supabase
    .from('orders')
    .update({ rider_id: riderId })
    .eq('id', orderId)
    .select()
    .single()
  if (error) throw error
  return fromRow(data)
}

// Once an order is Delivered, its status can no longer change —
// mirrors the database trigger so the UI can disable the control
// instead of letting the request fail.
export const isStatusLocked = (status) => status === 'Delivered'

export const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Ready',
  'Out For Delivery',
  'Delivered',
  'Cancelled',
]
