import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { KeyRound } from 'lucide-react'
import SEO from '../components/seo/SEO'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import { updatePassword } from '../services/customerAuthService'

// Reached via the link in the password-reset email — Supabase puts
// the visitor into a temporary recovery session automatically when
// they land here, so this page just needs to collect the new password.
export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setSubmitting(true)
    try {
      await updatePassword(password)
      setDone(true)
      setTimeout(() => navigate('/account'), 1500)
    } catch {
      setError('Could not reset your password — the link may have expired.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <SEO title="Reset Password" description="Choose a new password." path="/reset-password" />
      <div className="max-w-md mx-auto px-4 py-16">
        <Card className="p-8">
          <div className="flex flex-col items-center text-center gap-2 mb-6">
            <div className="w-11 h-11 rounded-full bg-amber-500/10 flex items-center justify-center">
              <KeyRound size={20} className="text-amber-500" />
            </div>
            <h1 className="font-display text-2xl text-cream-50">Set New Password</h1>
          </div>
          {done ? (
            <p className="text-success-500 text-sm text-center">
              Password updated — redirecting to your account…
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="New Password"
                autoComplete="new-password"
                required
                className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-100 focus:border-amber-500 outline-none"
              />
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Confirm New Password"
                autoComplete="new-password"
                required
                className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-100 focus:border-amber-500 outline-none"
              />
              {error && <p className="text-error-500 text-xs">{error}</p>}
              <Button type="submit" size="lg" className="w-full mt-1" disabled={submitting}>
                {submitting ? 'Saving...' : 'Update Password'}
              </Button>
            </form>
          )}
        </Card>
      </div>
    </>
  )
}
