// Site-wide auth state: the current Supabase session plus their
// `profiles` row (name/phone/role). Powers the public "Login /
// Account" button, the Customer Dashboard, and role checks for
// future staff dashboards. The existing /admin login flow
// (AdminAuthContext) is untouched and keeps working side by side —
// they observe the same underlying Supabase session.

import { createContext, useContext, useEffect, useState } from 'react'
import * as authService from '../services/customerAuthService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadProfile = async (s) => {
    if (s?.user) {
      const p = await authService.getProfile(s.user.id).catch(() => null)
      setProfile(p)
    } else {
      setProfile(null)
    }
  }

  useEffect(() => {
    authService.getSession().then(async (s) => {
      setSession(s)
      await loadProfile(s)
      setLoading(false)
    })
    const unsubscribe = authService.onAuthChange(async (s) => {
      setSession(s)
      await loadProfile(s)
    })
    return unsubscribe
  }, [])

  const signUp = async (fields) => {
    const result = await authService.signUp(fields)
    if (result.success) {
      setSession(result.session)
      await loadProfile(result.session)
    }
    return result
  }

  const signIn = async (email, password, rememberMe) => {
    const result = await authService.signIn(email, password, rememberMe)
    if (result.success) {
      setSession(result.session)
      setProfile(result.profile || null)
    }
    return result
  }

  const signOut = async () => {
    await authService.signOut()
    setSession(null)
    setProfile(null)
  }

  const refreshProfile = () => loadProfile(session)

  const role = profile?.role || (session ? 'customer' : null)
  // Matches is_staff()/is_owner() in the database exactly — a
  // suspended employee's role is still on the row, but they should
  // never be treated as active staff anywhere in the UI.
  const isStaff = !!role && role !== 'customer' && profile?.status !== 'suspended'
  const isOwner = role === 'owner' && profile?.status !== 'suspended'

  return (
    <AuthContext.Provider
      value={{ session, profile, loading, role, isStaff, signUp, signIn, signOut, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
