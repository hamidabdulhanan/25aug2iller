import { useState } from 'react'
import { ImageOff } from 'lucide-react'

// Real photography paths are wired throughout the app (e.g.
// /images/menu/margherita-pizza.jpg) but the actual image files
// aren't part of this build — drop real photos into /public/images
// using the same paths and this component will render them
// automatically. Until then it shows a tasteful placeholder instead
// of a broken-image icon.
export default function ImageWithFallback({ src, alt, className = '', loading = 'lazy' }) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-charcoal-700/60 text-cream-500 ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff size={28} strokeWidth={1.5} />
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      className={className}
      onError={() => setFailed(true)}
    />
  )
}
