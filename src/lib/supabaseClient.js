import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  // Fails loudly instead of silently hitting undefined/undefined —
  // this almost always means .env is missing or the dev server
  // wasn't restarted after adding it.
  throw new Error(
    'Missing Supabase config. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to a .env file ' +
      'in the project root (see .env.example), then restart `npm run dev`.'
  )
}

// "Remember Me" support: the session token itself always lives under
// the same key, but WHERE it's written (localStorage = survives
// closing the browser, sessionStorage = cleared when the tab closes)
// is decided at write-time by this flag. Call setRememberMe(false)
// right before signing in for a session-only login.
const REMEMBER_FLAG_KEY = 'pizza_remember_me'

export function setRememberMe(remember) {
  localStorage.setItem(REMEMBER_FLAG_KEY, remember ? 'true' : 'false')
}

const rememberMeStorage = {
  getItem: (key) => {
    const remember = localStorage.getItem(REMEMBER_FLAG_KEY) !== 'false'
    return (remember ? localStorage : sessionStorage).getItem(key)
  },
  setItem: (key, value) => {
    const remember = localStorage.getItem(REMEMBER_FLAG_KEY) !== 'false'
    ;(remember ? localStorage : sessionStorage).setItem(key, value)
    // Never leave a stale copy in the other storage
    ;(remember ? sessionStorage : localStorage).removeItem(key)
  },
  removeItem: (key) => {
    localStorage.removeItem(key)
    sessionStorage.removeItem(key)
  },
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { storage: rememberMeStorage, persistSession: true, autoRefreshToken: true },
})
