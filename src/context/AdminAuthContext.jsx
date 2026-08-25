// Thin wrapper around AuthContext for the /admin login flow. It does
// NOT keep its own separate session/role check anymore — that used
// to run on every Supabase auth event (including routine token
// refreshes) via its own independent listener, and any hiccup in
// that check would forcibly sign the whole app out mid-navigation
// (this was the "clicking Team/Orders shows nothing" bug — the
// session was being silently killed underneath the page). Now there
// is exactly one source of truth (AuthContext) for session + role,
// so nothing can race with it.

import { createContext, useContext } from 'react'
import { useAuth } from './AuthContext'

const AdminAuthContext = createContext(null)

export function AdminAuthProvider({ children }) {
  const { session, isStaff, loading, signIn, signOut } = useAuth()

  // Only true when signed in AND their role is an actual staff role —
  // a customer session never counts as "authenticated" here.
  const authenticated = !!session && isStaff

  const login = async (email, password) => {
    const result = await signIn(email, password, true)
    if (!result.success) return result

    const role = result.profile?.role || 'customer'
    if (role === 'customer') {
      // Right password, wrong door — don't leave a customer signed
      // in just because they tried the admin form.
      await signOut()
      return { success: false, error: 'Incorrect email or password.' }
    }
    return { success: true }
  }

  const logout = async () => {
    await signOut()
  }

  return (
    <AdminAuthContext.Provider value={{ authenticated, loading, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  )
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext)
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider')
  return ctx
}
