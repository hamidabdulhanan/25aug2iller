import { useState } from 'react'
import { useNavigate, useLocation, Link, Navigate } from 'react-router-dom'
import { LogIn } from 'lucide-react'
import SEO from '../components/seo/SEO'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { session, profile, signIn, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Agar pehle se session active hai aur user customer hai to account page par bhejain
  if (session && profile?.role === 'customer') {
    return <Navigate to={location.state?.from || '/account'} replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    const result = await signIn(email, password, rememberMe)

    if (result.success) {
      const userRole = result.profile?.role || 'customer'

      // Strict Check: Agar account customer nahi hai (staff/owner hai), to session clear karein aur simple invalid credentials error dikhayen
      if (userRole !== 'customer') {
        await signOut()
        setSubmitting(false)
        setError('Incorrect email or password.')
        return
      }

      setSubmitting(false)
      navigate(location.state?.from || '/account')
    } else {
      setSubmitting(false)
      setError(result.error || 'Incorrect email or password.')
    }
  }

  return (
    <>
      <SEO title="Login" description="Sign in to your account." path="/login" />
      <div className="max-w-md mx-auto px-4 py-16">
        <Card className="p-8">
          <div className="flex flex-col items-center text-center gap-2 mb-6">
            <div className="w-11 h-11 rounded-full bg-amber-500/10 flex items-center justify-center">
              <LogIn size={20} className="text-amber-500" />
            </div>
            <h1 className="font-display text-2xl text-cream-50">Welcome Back</h1>
            <p className="text-cream-500 text-xs">Sign in to track orders, save addresses, and more.</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              autoComplete="email"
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

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-cream-300">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="accent-amber-500"
                />
                Remember me
              </label>
              <Link to="/forgot-password" className="text-amber-500 hover:underline">
                Forgot password?
              </Link>
            </div>

            {error && <p className="text-error-500 text-xs font-medium">{error}</p>}

            <Button type="submit" size="lg" className="w-full mt-1" disabled={submitting}>
              {submitting ? 'Signing In...' : 'Log In'}
            </Button>
          </form>

          <p className="text-center text-cream-500 text-xs mt-6">
            Don't have an account?{' '}
            <Link to="/signup" className="text-amber-500 hover:underline">
              Sign up
            </Link>
          </p>
        </Card>
      </div>
    </>
  )
}