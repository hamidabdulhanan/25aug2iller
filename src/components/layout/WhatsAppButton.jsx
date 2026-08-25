import { MessageCircle } from 'lucide-react'
import { useBusinessProfile } from '../../context/BusinessProfileContext'

export default function WhatsAppButton() {
  const { name, whatsappNumber } = useBusinessProfile()
  const message = encodeURIComponent(`Hi ${name}, I'd like to place an order.`)

  if (!whatsappNumber) return null

  return (
    <a
      href={`https://wa.me/${whatsappNumber}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed z-40 bottom-24 md:bottom-6 right-4 sm:right-6 w-14 h-14 rounded-full bg-success-500 text-cream-50 flex items-center justify-center shadow-[0_10px_30px_-6px_rgba(0,0,0,0.6)] hover:brightness-110 transition-all"
    >
      <MessageCircle size={26} />
    </a>
  )
}
