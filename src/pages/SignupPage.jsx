import { useState } from 'react'
import { useNavigate, useLocation, Link, Navigate } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import SEO from '../components/seo/SEO'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import { useAuth } from '../context/AuthContext'

export default function SignupPage() {
  const { session, signUp } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [needsConfirmation, setNeedsConfirmation] = useState(false)

  if (session) return <Navigate to={location.state?.from || '/account'} replace />

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    setSubmitting(true)
    const result = await signUp(form)
    setSubmitting(false)
    if (!result.success) {
      setError(result.error || 'Could not create your account — please try again.')
      return
    }
    if (result.session) {
      navigate(location.state?.from || '/account')
    } else {
      // Email confirmation is required by the Supabase project settings.
      setNeedsConfirmation(true)
    }
  }

  if (needsConfirmation) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <Card className="p-8">
          <h1 className="font-display text-2xl text-cream-50 mb-3">Check Your Email</h1>
          <p className="text-cream-500 text-sm">
            We've sent a confirmation link to {form.email}. Verify it, then come back and log in.
          </p>
          <Link
            to="/login"
            state={{ from: location.state?.from }}
            className="text-amber-500 text-sm hover:underline mt-6 inline-block"
          >
            Back to Login
          </Link>
        </Card>
      </div>
    )
  }

  return (
    <>
      <SEO title="Sign Up" description="Create your account." path="/signup" />
      <div className="max-w-md mx-auto px-4 py-16">
        <Card className="p-8">
          <div className="flex flex-col items-center text-center gap-2 mb-6">
            <div className="w-11 h-11 rounded-full bg-amber-500/10 flex items-center justify-center">
              <UserPlus size={20} className="text-amber-500" />
            </div>
            <h1 className="font-display text-2xl text-cream-50">Create Account</h1>
            <p className="text-cream-500 text-xs">Save your details for faster checkout next time.</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              value={form.name}
              onChange={set('name')}
              placeholder="Full Name"
              required
              className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-100 focus:border-amber-500 outline-none"
            />
            <input
              value={form.phone}
              onChange={set('phone')}
              placeholder="Phone Number"
              required
              className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-100 focus:border-amber-500 outline-none"
            />
            <input
              type="email"
              value={form.email}
              onChange={set('email')}
              placeholder="Email"
              autoComplete="email"
              required
              className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-100 focus:border-amber-500 outline-none"
            />
            <input
              type="password"
              value={form.password}
              onChange={set('password')}
              placeholder="Password (min. 6 characters)"
              autoComplete="new-password"
              required
              className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-100 focus:border-amber-500 outline-none"
            />

            {error && <p className="text-error-500 text-xs">{error}</p>}

            <Button type="submit" size="lg" className="w-full mt-1" disabled={submitting}>
              {submitting ? 'Creating Account...' : 'Sign Up'}
            </Button>
          </form>

          <p className="text-center text-cream-500 text-xs mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-amber-500 hover:underline">
              Log in
            </Link>
          </p>
        </Card>
      </div>
    </>
  )
}
