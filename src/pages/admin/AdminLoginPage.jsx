import { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { Lock } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import { useAdminAuth } from '../../context/AdminAuthContext'

export default function AdminLoginPage() {
  const { authenticated, login } = useAdminAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (authenticated) return <Navigate to="/admin" replace />

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    // useAdminAuth().login() already rejects (and signs back out) any
    // account whose role is 'customer' — a right password on the
    // wrong door still reads as "Incorrect email or password."
    const result = await login(email, password)
    setSubmitting(false)
    if (result.success) {
      navigate('/admin')
    } else {
      setError(result.error || 'Incorrect email or password.')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-charcoal-950 px-4">
      <Card className="w-full max-w-sm p-8">
        <div className="flex flex-col items-center text-center gap-2 mb-6">
          <div className="w-11 h-11 rounded-full bg-amber-500/10 flex items-center justify-center">
            <Lock size={20} className="text-amber-500" />
          </div>
          <h1 className="font-display text-2xl text-cream-50">Admin Login</h1>
          <p className="text-cream-500 text-xs">
            Sign in with the admin account created in Supabase Authentication.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            autoComplete="username"
            required
            className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-100 focus:border-amber-500 outline-none"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            autoComplete="current-password"
            required
            className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-100 focus:border-amber-500 outline-none"
          />
          {error && <p className="text-error-500 text-xs font-medium">{error}</p>}
          <Button type="submit" size="lg" className="w-full mt-1" disabled={submitting}>
            {submitting ? 'Signing In...' : 'Log In'}
          </Button>
        </form>
      </Card>
    </div>
  )
}
