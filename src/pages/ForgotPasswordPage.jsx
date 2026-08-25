import { useState } from 'react'
import { Link } from 'react-router-dom'
import { KeyRound, CheckCircle2 } from 'lucide-react'
import SEO from '../components/seo/SEO'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import { sendPasswordReset } from '../services/customerAuthService'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await sendPasswordReset(email)
      setSent(true)
    } catch {
      setError('Could not send the reset link — please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <SEO title="Forgot Password" description="Reset your account password." path="/forgot-password" />
      <div className="max-w-md mx-auto px-4 py-16">
        <Card className="p-8">
          {sent ? (
            <div className="text-center flex flex-col items-center gap-3">
              <CheckCircle2 size={32} className="text-success-500" />
              <h1 className="font-display text-xl text-cream-50">Check Your Email</h1>
              <p className="text-cream-500 text-sm">
                If an account exists for {email}, a password reset link is on its way.
              </p>
              <Link to="/login" className="text-amber-500 text-sm hover:underline mt-2">
                Back to Login
              </Link>
            </div>
          ) : (
            <>
              <div className="flex flex-col items-center text-center gap-2 mb-6">
                <div className="w-11 h-11 rounded-full bg-amber-500/10 flex items-center justify-center">
                  <KeyRound size={20} className="text-amber-500" />
                </div>
                <h1 className="font-display text-2xl text-cream-50">Reset Password</h1>
                <p className="text-cream-500 text-xs">We'll email you a link to reset it.</p>
              </div>
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  required
                  className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-100 focus:border-amber-500 outline-none"
                />
                {error && <p className="text-error-500 text-xs">{error}</p>}
                <Button type="submit" size="lg" className="w-full mt-1" disabled={submitting}>
                  {submitting ? 'Sending...' : 'Send Reset Link'}
                </Button>
              </form>
              <p className="text-center text-cream-500 text-xs mt-6">
                <Link to="/login" className="text-amber-500 hover:underline">
                  Back to Login
                </Link>
              </p>
            </>
          )}
        </Card>
      </div>
    </>
  )
}
