import { useState } from 'react'
import { Star, CheckCircle2 } from 'lucide-react'
import Button from '../ui/Button'
import Card from '../ui/Card'
import { submitReview } from '../../services/reviewService'

export default function ReviewForm({ orderNumber, phone }) {
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [review, setReview] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (rating === 0) {
      setError('Please select a star rating.')
      return
    }
    setSubmitting(true)
    try {
      await submitReview({ orderNumber, phone, rating, review })
      setSubmitted(true)
    } catch {
      setError('Could not submit your review — please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <Card className="p-5 flex items-center gap-3">
        <CheckCircle2 size={20} className="text-success-500 shrink-0" />
        <p className="text-cream-100 text-sm">Thanks for your feedback!</p>
      </Card>
    )
  }

  return (
    <Card className="p-5">
      <h3 className="text-cream-50 font-semibold text-sm mb-3">How was your order?</h3>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              onMouseEnter={() => setHoverRating(n)}
              onMouseLeave={() => setHoverRating(0)}
              aria-label={`${n} star${n === 1 ? '' : 's'}`}
            >
              <Star
                size={26}
                className={n <= (hoverRating || rating) ? 'fill-amber-500 text-amber-500' : 'text-charcoal-600'}
              />
            </button>
          ))}
        </div>
        <textarea
          value={review}
          onChange={(e) => setReview(e.target.value)}
          rows={3}
          placeholder="Tell us what you liked (optional)"
          className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-sm text-cream-100 focus:border-amber-500 outline-none resize-none"
        />
        {error && <p className="text-error-500 text-xs">{error}</p>}
        <Button type="submit" disabled={submitting} className="self-start">
          {submitting ? 'Submitting...' : 'Submit Review'}
        </Button>
      </form>
    </Card>
  )
}
