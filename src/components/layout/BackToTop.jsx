import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'

export default function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!visible) return null

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      className="fixed z-40 bottom-24 md:bottom-6 left-4 sm:left-6 w-11 h-11 rounded-full bg-charcoal-800 border border-charcoal-600 text-cream-100 flex items-center justify-center hover:border-amber-500 hover:text-amber-500 transition-colors"
    >
      <ArrowUp size={18} />
    </button>
  )
}
