import { Link } from 'react-router-dom'
import { Phone, Clock, Users, Camera } from 'lucide-react'
import { business } from '../../data/business'
import { useBusinessProfile } from '../../context/BusinessProfileContext'

export default function Footer() {
  const year = new Date().getFullYear()
  const { name, phone, facebook, instagram } = useBusinessProfile()
  return (
    <footer className="bg-charcoal-900 border-t border-charcoal-700/60 mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h3 className="font-display text-xl text-cream-50 mb-3">{name}</h3>
          <p className="text-cream-500 text-sm leading-relaxed">{business.tagline}</p>
        </div>

        <div>
          <h4 className="text-cream-100 font-semibold mb-3 text-sm uppercase tracking-wide">
            Explore
          </h4>
          <ul className="flex flex-col gap-2 text-sm text-cream-500">
            <li><Link to="/menu" className="hover:text-amber-400">Menu</Link></li>
            <li><Link to="/about" className="hover:text-amber-400">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-amber-400">Contact</Link></li>
            <li><Link to="/track-order" className="hover:text-amber-400">Track Order</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-cream-100 font-semibold mb-3 text-sm uppercase tracking-wide">
            Get In Touch
          </h4>
          <ul className="flex flex-col gap-3 text-sm text-cream-500">
            <li className="flex items-center gap-2">
              <Phone size={16} className="text-amber-500" />
              <a href={`tel:${phone}`} className="hover:text-amber-400">
                {phone}
              </a>
            </li>
            <li className="flex items-start gap-2">
              <Clock size={16} className="text-amber-500 mt-0.5 shrink-0" />
              <span>{business.hours.display}</span>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-cream-100 font-semibold mb-3 text-sm uppercase tracking-wide">
            Follow Us
          </h4>
          <div className="flex items-center gap-3">
            <a
              href={facebook || '#'}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="w-10 h-10 rounded-full bg-charcoal-800 flex items-center justify-center hover:bg-amber-500 hover:text-charcoal-950 transition-colors"
            >
              <Users size={18} />
            </a>
            <a
              href={instagram || '#'}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="w-10 h-10 rounded-full bg-charcoal-800 flex items-center justify-center hover:bg-amber-500 hover:text-charcoal-950 transition-colors"
            >
              <Camera size={18} />
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-charcoal-700/60 py-5 text-center text-xs text-cream-500">
        © {year} {name}. All rights reserved. ·{' '}
        <Link to="/admin/login" className="hover:text-amber-400">
          Admin
        </Link>
      </div>
    </footer>
  )
}
