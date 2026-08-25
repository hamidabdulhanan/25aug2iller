import { X, User } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useBusinessProfile } from '../../context/BusinessProfileContext'
import { useAuth } from '../../context/AuthContext'

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/menu', label: 'Menu' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
  { to: '/track-order', label: 'Track Order' },
]

export default function MenuDrawer({ open, onClose }) {
  const { name, phone } = useBusinessProfile()
  const { session, profile } = useAuth()
  return (
    <div
      className={`fixed inset-0 z-50 md:hidden transition-all duration-300 ${
        open ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
      aria-hidden={!open}
    >
      <div
        className={`absolute inset-0 bg-charcoal-950/70 transition-opacity duration-300 ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
      />
      <div
        className={`absolute top-0 right-0 h-full w-[78%] max-w-xs bg-charcoal-800 border-l border-charcoal-700 p-6 flex flex-col gap-1 transition-transform duration-300 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between mb-6">
          <span className="font-display text-lg text-cream-50">{name}</span>
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-charcoal-700"
          >
            <X size={20} />
          </button>
        </div>
        {LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            onClick={onClose}
            className={({ isActive }) =>
              `py-3 text-base font-medium border-b border-charcoal-700/60 ${
                isActive ? 'text-amber-500' : 'text-cream-100'
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
        <NavLink
          to={session ? '/account' : '/login'}
          onClick={onClose}
          className={({ isActive }) =>
            `flex items-center gap-2 py-3 text-base font-medium border-b border-charcoal-700/60 ${
              isActive ? 'text-amber-500' : 'text-cream-100'
            }`
          }
        >
          <User size={17} />
          {session ? (profile?.name || 'My Account') : 'Login / Account'}
        </NavLink>
        <a
          href={`tel:${phone}`}
          className="mt-6 text-center py-3 rounded-full bg-amber-500 text-charcoal-950 font-semibold"
        >
          Call {phone}
        </a>
      </div>
    </div>
  )
}
