// Dine-in table numbers live in Supabase (table: restaurant_tables).
// Everyone can read them (needed at checkout); only a signed-in admin
// can add/remove one.

import { supabase } from '../lib/supabaseClient'

export const getTables = async () => {
  const { data, error } = await supabase
    .from('restaurant_tables')
    .select('table_number')
    .order('table_number', { ascending: true })
  if (error) throw error
  return (data || []).map((r) => r.table_number)
}

// Adds the next sequential table number (or a specific number if given).
export const addTable = async (tableNumber) => {
  const tables = await getTables()
  const next = tableNumber ?? (tables.length === 0 ? 1 : Math.max(...tables) + 1)
  if (tables.includes(next)) return { error: `Table ${next} already exists.` }
  const { error } = await supabase.from('restaurant_tables').insert({ table_number: next })
  if (error) return { error: error.message }
  return { table: next }
}

export const removeTable = async (tableNumber) => {
  const { error } = await supabase.from('restaurant_tables').delete().eq('table_number', tableNumber)
  if (error) throw error
}

export const isValidTable = async (tableNumber) => {
  const tables = await getTables()
  return tables.includes(Number(tableNumber))
}

// Pure, synchronous check against an already-fetched list — use this
// in forms so every keystroke doesn't trigger a new network request.
export const isValidTableInList = (tables, tableNumber) => tables.includes(Number(tableNumber))
