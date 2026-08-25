import { useState } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import SectionHeading from '../ui/SectionHeading'
import ImageWithFallback from '../ui/ImageWithFallback'

// Replace with real, high-res restaurant photography before launch.
const GALLERY_IMAGES = [
  { id: 'g1', src: '/images/gallery/gallery-1.jpg', alt: 'Fresh pizza out of the oven' },
  { id: 'g2', src: '/images/gallery/gallery-2.jpg', alt: 'Close-up of cheese pull' },
  { id: 'g3', src: '/images/gallery/gallery-3.jpg', alt: 'Wings and dips platter' },
  { id: 'g4', src: '/images/gallery/gallery-4.jpg', alt: 'Chef stretching dough' },
  { id: 'g5', src: '/images/gallery/gallery-5.jpg', alt: 'Loaded fries close-up' },
  { id: 'g6', src: '/images/gallery/gallery-6.jpg', alt: 'Restaurant interior' },
]

export default function FoodGallery() {
  const [activeIndex, setActiveIndex] = useState(null)

  const close = () => setActiveIndex(null)
  const prev = () =>
    setActiveIndex((i) => (i - 1 + GALLERY_IMAGES.length) % GALLERY_IMAGES.length)
  const next = () => setActiveIndex((i) => (i + 1) % GALLERY_IMAGES.length)

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
      <SectionHeading eyebrow="A Closer Look" title="Food Gallery" />
      <div className="mt-10 columns-2 sm:columns-3 gap-4 [&>*]:mb-4">
        {GALLERY_IMAGES.map((img, i) => (
          <button
            key={img.id}
            onClick={() => setActiveIndex(i)}
            className="block w-full rounded-2xl overflow-hidden border border-charcoal-700/60 hover:border-amber-500/50 transition-colors"
            style={{ breakInside: 'avoid' }}
          >
            <ImageWithFallback
              src={img.src}
              alt={img.alt}
              className={`w-full object-cover ${i % 3 === 0 ? 'aspect-[3/4]' : 'aspect-square'}`}
            />
          </button>
        ))}
      </div>

      {activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-charcoal-950/95 flex items-center justify-center p-4 touch-pan-x"
          onClick={close}
          onTouchStart={(e) => (e.currentTarget.dataset.startX = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const startX = Number(e.currentTarget.dataset.startX || 0)
            const diff = e.changedTouches[0].clientX - startX
            if (diff > 50) prev()
            if (diff < -50) next()
          }}
        >
          <button
            onClick={close}
            aria-label="Close preview"
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-charcoal-800 flex items-center justify-center"
          >
            <X size={20} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); prev() }}
            aria-label="Previous image"
            className="hidden sm:flex absolute left-5 w-10 h-10 rounded-full bg-charcoal-800 items-center justify-center"
          >
            <ChevronLeft size={20} />
          </button>
          <ImageWithFallback
            src={GALLERY_IMAGES[activeIndex].src}
            alt={GALLERY_IMAGES[activeIndex].alt}
            className="max-h-[80vh] max-w-full rounded-xl object-contain"
          />
          <button
            onClick={(e) => { e.stopPropagation(); next() }}
            aria-label="Next image"
            className="hidden sm:flex absolute right-5 w-10 h-10 rounded-full bg-charcoal-800 items-center justify-center"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      )}
    </section>
  )
}
