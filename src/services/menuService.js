// Menu items live in Supabase (table: menu_items). Every page reads
// through this service — never through data/menuItems.js directly —
// so the admin panel's add/edit/delete take effect everywhere at once.

import { supabase } from '../lib/supabaseClient'

const fromRow = (row) => ({
  id: row.id,
  categoryId: row.category_id,
  name: row.name,
  description: row.description || '',
  image: row.image || '',
  isBestseller: row.is_bestseller,
  status: row.status,
  basePrice: Number(row.base_price),
  sizes: row.sizes || [],
})

const toRow = (item) => ({
  category_id: item.categoryId,
  name: item.name,
  description: item.description,
  image: item.image,
  is_bestseller: !!item.isBestseller,
  status: item.status || 'active',
  base_price: Number(item.basePrice),
  sizes: item.sizes || [],
})

export const getAllItems = async () => {
  const { data, error } = await supabase
    .from('menu_items')
    .select('*')
    .order('created_at', { ascending: true })
  if (error) throw error
  return (data || []).map(fromRow)
}

export const getItemsByCategory = async (categoryId) => {
  const { data, error } = await supabase
    .from('menu_items')
    .select('*')
    .eq('category_id', categoryId)
    .eq('status', 'active')
  if (error) throw error
  return (data || []).map(fromRow)
}

export const getBestsellers = async () => {
  const { data, error } = await supabase
    .from('menu_items')
    .select('*')
    .eq('is_bestseller', true)
    .eq('status', 'active')
  if (error) throw error
  return (data || []).map(fromRow)
}

export const getItemById = async (id) => {
  const { data, error } = await supabase.from('menu_items').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return data ? fromRow(data) : null
}

export const getItemsByIds = async (ids) => {
  if (!ids || ids.length === 0) return []
  const { data, error } = await supabase.from('menu_items').select('*').in('id', ids)
  if (error) throw error
  return (data || []).map(fromRow)
}

export const addItem = async (item) => {
  const { data, error } = await supabase.from('menu_items').insert(toRow(item)).select().single()
  if (error) throw error
  return fromRow(data)
}

export const updateItem = async (id, updates) => {
  const { data, error } = await supabase
    .from('menu_items')
    .update(toRow({ ...updates }))
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return fromRow(data)
}

export const deleteItem = async (id) => {
  const { error } = await supabase.from('menu_items').delete().eq('id', id)
  if (error) throw error
}
