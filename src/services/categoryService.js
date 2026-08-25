// Menu categories live in Supabase (table: menu_categories). Admin
// manages them at /admin/categories; the public Menu page's filter
// pills and the "Add Item" category dropdown both read from here live.

import { supabase } from '../lib/supabaseClient'

const slugify = (name) =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

const fromRow = (row) => ({ id: row.id, name: row.name, slug: row.slug, sortOrder: row.sort_order })

export const getAllCategories = async () => {
  const { data, error } = await supabase
    .from('menu_categories')
    .select('*')
    .order('sort_order', { ascending: true })
  if (error) throw error
  return (data || []).map(fromRow)
}

export const addCategory = async (name) => {
  const { data: existing } = await supabase
    .from('menu_categories')
    .select('sort_order')
    .order('sort_order', { ascending: false })
    .limit(1)
  const nextOrder = existing?.[0] ? existing[0].sort_order + 1 : 0
  const id = `cat-${slugify(name)}-${Date.now().toString(36)}`
  const { data, error } = await supabase
    .from('menu_categories')
    .insert({ id, name, slug: slugify(name), sort_order: nextOrder })
    .select()
    .single()
  if (error) throw error
  return fromRow(data)
}

export const updateCategory = async (id, name) => {
  const { data, error } = await supabase
    .from('menu_categories')
    .update({ name, slug: slugify(name) })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return fromRow(data)
}

// Menu items pointing at this category will have category_id set to
// null (see schema's on delete set null) rather than being deleted.
export const deleteCategory = async (id) => {
  const { error } = await supabase.from('menu_categories').delete().eq('id', id)
  if (error) throw error
}
