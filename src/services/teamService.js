// Team members live in Supabase (table: team_members) and are shown
// on the public About page. Admin manages them at /admin/team.

import { supabase } from '../lib/supabaseClient'

const fromRow = (row) => ({
  id: row.id,
  name: row.name,
  designation: row.designation,
  photo: row.photo || '',
  sortOrder: row.sort_order,
  status: row.status,
})

const toRow = (member) => ({
  name: member.name,
  designation: member.designation,
  photo: member.photo || '',
  sort_order: member.sortOrder ?? 0,
  status: member.status || 'active',
})

export const getActiveTeamMembers = async () => {
  const { data, error } = await supabase
    .from('team_members')
    .select('*')
    .eq('status', 'active')
    .order('sort_order', { ascending: true })
  if (error) throw error
  return (data || []).map(fromRow)
}

export const getAllTeamMembers = async () => {
  const { data, error } = await supabase
    .from('team_members')
    .select('*')
    .order('sort_order', { ascending: true })
  if (error) throw error
  return (data || []).map(fromRow)
}

export const addTeamMember = async (member) => {
  const { data, error } = await supabase.from('team_members').insert(toRow(member)).select().single()
  if (error) throw error
  return fromRow(data)
}

export const updateTeamMember = async (id, updates) => {
  const { data, error } = await supabase
    .from('team_members')
    .update(toRow(updates))
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return fromRow(data)
}

export const deleteTeamMember = async (id) => {
  const { error } = await supabase.from('team_members').delete().eq('id', id)
  if (error) throw error
}
