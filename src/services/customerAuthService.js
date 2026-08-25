// Customer account auth via Supabase Auth (same underlying session as
// the admin login — Supabase only tracks one signed-in user per
// browser at a time, and this project uses that single session plus
// a `profiles.role` column to tell customers and staff apart; see
// AuthContext.jsx and is_staff() in the database).

import { supabase, setRememberMe } from '../lib/supabaseClient'

export async function signUp({ name, phone, email, password }) {
  // Pre-check so the person gets a clear message instead of a generic
  // database error — the unique index in the database is the real
  // enforcement of "one account per phone number", this is just UX.
  if (phone) {
    const { data: taken } = await supabase.rpc('phone_is_taken', { p_phone: phone })
    if (taken) {
      return {
        success: false,
        error: 'An account with this phone number already exists. Please log in instead.',
      }
    }
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name, phone } },
  })
  if (error) return { success: false, error: error.message }
  return { success: true, session: data.session, user: data.user }
}

export async function signIn(email, password, rememberMe = true) {
  setRememberMe(rememberMe)
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return { success: false, error: error.message }
  const { data: profileRow } = await supabase.from('profiles').select('*').eq('id', data.user.id).maybeSingle()
  return { success: true, session: data.session, profile: profileRow }
}

export async function signOut() {
  await supabase.auth.signOut()
}

export async function getSession() {
  const { data } = await supabase.auth.getSession()
  return data.session
}

export function onAuthChange(callback) {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session))
  return () => data.subscription.unsubscribe()
}

export async function sendPasswordReset(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  })
  if (error) throw error
}

// Used on the /reset-password page after the user follows the email link.
export async function updatePassword(newPassword) {
  const { error } = await supabase.auth.updateUser({ password: newPassword })
  if (error) throw error
}

export async function getProfile(userId) {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
  if (error) throw error
  return data
}

// role/status are silently ignored by the database if sent by a
// non-staff user (see prevent_role_self_escalation trigger) — only
// name/phone actually change here.
export async function updateProfile(userId, { name, phone }) {
  const { error } = await supabase.from('profiles').update({ name, phone }).eq('id', userId)
  if (error) throw error
}
