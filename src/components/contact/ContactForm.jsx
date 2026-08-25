import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import Button from '../ui/Button'
import { submitContactMessage } from '../../services/contactService'

export default function ContactForm() {
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' })
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await submitContactMessage(form)
      setSubmitted(true)
      setForm({ name: '', phone: '', email: '', message: '' })
    } catch {
      setError('Could not send your message — please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center text-center gap-3 py-10">
        <CheckCircle2 size={32} className="text-success-500" />
        <p className="text-cream-100 font-semibold">Message sent — we'll get back to you soon.</p>
        <button
          onClick={() => setSubmitted(false)}
          className="text-amber-500 text-sm underline"
        >
          Send another message
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label htmlFor="c-name" className="text-cream-100 text-sm font-medium mb-1.5 block">
          Name
        </label>
        <input
          id="c-name"
          required
          value={form.name}
          onChange={set('name')}
          className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-100 focus:border-amber-500 outline-none"
        />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="c-phone" className="text-cream-100 text-sm font-medium mb-1.5 block">
            Phone
          </label>
          <input
            id="c-phone"
            type="tel"
            required
            value={form.phone}
            onChange={set('phone')}
            className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-100 focus:border-amber-500 outline-none"
          />
        </div>
        <div>
          <label htmlFor="c-email" className="text-cream-100 text-sm font-medium mb-1.5 block">
            Email
          </label>
          <input
            id="c-email"
            type="email"
            value={form.email}
            onChange={set('email')}
            className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-100 focus:border-amber-500 outline-none"
          />
        </div>
      </div>
      <div>
        <label htmlFor="c-message" className="text-cream-100 text-sm font-medium mb-1.5 block">
          Message
        </label>
        <textarea
          id="c-message"
          required
          rows={4}
          value={form.message}
          onChange={set('message')}
          className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-100 focus:border-amber-500 outline-none resize-none"
        />
      </div>
      {error && <p className="text-error-500 text-xs">{error}</p>}
      <Button type="submit" size="lg" className="w-full mt-2" disabled={submitting}>
        {submitting ? 'Sending...' : 'Send Message'}
      </Button>
    </form>
  )
}
