import ImageWithFallback from '../ui/ImageWithFallback'

export default function ProductGallery({ image, name }) {
  return (
    <div className="rounded-[var(--radius-card)] overflow-hidden border border-charcoal-700/60 aspect-square bg-charcoal-800">
      <ImageWithFallback src={image} alt={name} className="w-full h-full object-cover" loading="eager" />
    </div>
  )
}
