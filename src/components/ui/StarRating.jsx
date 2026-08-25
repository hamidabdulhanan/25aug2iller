import { Star } from 'lucide-react'

export default function StarRating({ rating = 0, size = 16 }) {
  return (
    <div className="flex items-center gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          className={n <= rating ? 'fill-amber-500 text-amber-500' : 'text-charcoal-600'}
        />
      ))}
    </div>
  )
}
