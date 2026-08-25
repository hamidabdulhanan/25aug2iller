import { useEffect, useState } from 'react'
import { Menu, User } from 'lucide-react'
import { NavLink, Link } from 'react-router-dom'
import { useBusinessProfile } from '../../context/BusinessProfileContext'
import { useAuth } from '../../context/AuthContext'
import CartButton from './CartButton'
import MenuDrawer from './MenuDrawer'
import Button from '../ui/Button'

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/menu', label: 'Menu' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const { name, logo } = useBusinessProfile()
  const { session, profile } = useAuth()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-charcoal-950/95 backdrop-blur border-b border-charcoal-700/60'
            : 'bg-transparent'
        }`}
      >
        <nav className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 h-16">
          <Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold text-cream-50">
            {logo ? (
              <img src={logo} alt={name} className="h-9 w-9 rounded-full object-cover" />
            ) : null}
            <span>{name}</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${
                    isActive ? 'text-amber-500' : 'text-cream-100 hover:text-amber-400'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Link to="/track-order" className="hidden md:inline-flex">
              <Button variant="secondary" size="sm">
                Track Order
              </Button>
            </Link>
            <Link to="/menu" className="hidden sm:inline-flex">
              <Button variant="primary" size="sm">
                Order Now
              </Button>
            </Link>
            <Link to={session ? '/account' : '/login'} className="hidden md:inline-flex">
              <Button variant="secondary" size="sm">
                <User size={15} />
                {session ? (profile?.name?.split(' ')[0] || 'Account') : 'Login'}
              </Button>
            </Link>
            <CartButton />
            <button
              className="md:hidden w-10 h-10 flex items-center justify-center rounded-full hover:bg-charcoal-700/60"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>
          </div>
        </nav>
      </header>
      <MenuDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  )
}
