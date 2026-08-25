// Favorite menu items live in Supabase (table: customer_favorites),
// scoped to the logged-in customer via RLS.

import { supabase } from '../lib/supabaseClient'

export const getMyFavoriteIds = async () => {
  const { data, error } = await supabase.from('customer_favorites').select('menu_item_id')
  if (error) throw error
  return (data || []).map((r) => r.menu_item_id)
}

export const addFavorite = async (menuItemId) => {
  const { data: userData } = await supabase.auth.getUser()
  if (!userData?.user) throw new Error('Not signed in.')
  const { error } = await supabase
    .from('customer_favorites')
    .insert({ user_id: userData.user.id, menu_item_id: menuItemId })
  if (error && error.code !== '23505') throw error // ignore duplicate-favorite conflicts
}

export const removeFavorite = async (menuItemId) => {
  const { error } = await supabase.from('customer_favorites').delete().eq('menu_item_id', menuItemId)
  if (error) throw error
}
