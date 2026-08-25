import Card from './Card'
import StarRating from './StarRating'

export default function ReviewCard({ review }) {
  return (
    <Card className="p-5 flex flex-col gap-3 h-full">
      <StarRating rating={review.rating} />
      <p className="text-cream-100 text-sm leading-relaxed">{review.review}</p>
      <span className="text-cream-500 text-xs font-semibold mt-auto">
        {review.customerName}
      </span>
    </Card>
  )
}
