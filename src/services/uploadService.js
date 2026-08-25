// Uploads a file to the public "images" Supabase Storage bucket and
// returns its public URL. Used by the admin panel's image pickers
// (menu items, team photos, shop logo) — see supabase/schema.sql /
// migration_3_storage.sql for the bucket + RLS policies (only a
// signed-in admin can upload; anyone can view).

import { supabase } from '../lib/supabaseClient'

export async function uploadImage(file, folder) {
  const ext = file.name.split('.').pop() || 'jpg'
  const id = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`
  const path = `${folder}/${id}.${ext}`

  const { error } = await supabase.storage.from('images').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  })
  if (error) throw error

  const { data } = supabase.storage.from('images').getPublicUrl(path)
  return data.publicUrl
}
