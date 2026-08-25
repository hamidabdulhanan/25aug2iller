import { useEffect, useState } from 'react'
import { Trash2, MessageSquareText, EyeOff, Eye } from 'lucide-react'
import { getAllReviews, setReviewApproved, deleteReview } from '../../services/reviewService'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import StarRating from '../../components/ui/StarRating'

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([])

  const refresh = () => getAllReviews().then(setReviews).catch(() => setReviews([]))

  useEffect(() => {
    refresh()
  }, [])

  const toggleApproved = async (review) => {
    await setReviewApproved(review.id, !review.approved)
    refresh()
  }

  const handleDelete = async (id) => {
    await deleteReview(id)
    refresh()
  }

  return (
    <div>
      <h1 className="font-display text-2xl text-cream-50 mb-1">Customer Reviews</h1>
      <p className="text-cream-500 text-sm mb-6">
        Customers can leave a review once their order is Delivered. Hide anything inappropriate —
        only "Visible" reviews show on the Home page.
      </p>

      {reviews.length === 0 ? (
        <div className="flex flex-col items-center gap-3 text-center py-16 border border-dashed border-charcoal-700 rounded-2xl">
          <MessageSquareText size={26} className="text-amber-500" />
          <p className="text-cream-300 text-sm">No reviews submitted yet.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {reviews.map((review) => (
            <Card key={review.id} className="p-4 flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-cream-50 font-semibold text-sm">{review.customerName}</span>
                  <StarRating rating={review.rating} size={13} />
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={review.approved ? 'success' : 'neutral'}>
                    {review.approved ? 'Visible' : 'Hidden'}
                  </Badge>
                  <button
                    onClick={() => toggleApproved(review)}
                    className="text-cream-500 hover:text-amber-500"
                    aria-label={review.approved ? 'Hide' : 'Show'}
                  >
                    {review.approved ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                  <button onClick={() => handleDelete(review.id)} className="text-cream-500 hover:text-error-500" aria-label="Delete">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <p className="text-cream-300 text-sm">{review.review}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}