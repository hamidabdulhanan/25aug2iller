import { useEffect, useState } from 'react'
import { getApprovedReviews } from '../../services/reviewService'
import SectionHeading from '../ui/SectionHeading'
import ReviewCard from '../ui/ReviewCard'
import { MessageSquareText } from 'lucide-react'

export default function ReviewsSection() {
  const [reviews, setReviews] = useState([])

  useEffect(() => {
    getApprovedReviews().then(setReviews).catch(() => setReviews([]))
  }, [])

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
      <SectionHeading
        eyebrow="Customer Love"
        title="What People Are Saying"
        align="center"
      />
      {reviews.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-3 text-center py-10 border border-dashed border-charcoal-700 rounded-2xl">
          <MessageSquareText size={26} className="text-amber-500" />
          <p className="text-cream-300 text-sm max-w-sm">
            No reviews yet — be the first to tell us how we did after your order.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {reviews.slice(0, 6).map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      )}
    </section>
  )
}
