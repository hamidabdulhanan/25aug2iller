import { NavLink, Outlet, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { User, ClipboardList, MapPin, Heart, LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const LINKS = [
  { to: '/account', label: 'Profile', icon: User, end: true },
  { to: '/account/orders', label: 'Order History', icon: ClipboardList },
  { to: '/account/addresses', label: 'Addresses', icon: MapPin },
  { to: '/account/favorites', label: 'Favorites', icon: Heart },
]

export default function AccountLayout() {
  const { session, loading, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  if (loading) {
    return <p className="text-cream-500 text-center py-24">Loading…</p>
  }

  if (!session) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  const handleLogout = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-display text-3xl text-cream-50 mb-8">My Account</h1>
      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="lg:w-56 shrink-0">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar pb-2 lg:pb-0">
            {LINKS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors shrink-0 ${
                    isActive ? 'bg-amber-500 text-charcoal-950' : 'text-cream-300 hover:bg-charcoal-800'
                  }`
                }
              >
                <Icon size={16} /> {label}
              </NavLink>
            ))}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-cream-300 hover:bg-charcoal-800 text-left shrink-0"
            >
              <LogOut size={16} /> Log Out
            </button>
          </nav>
        </aside>
        <div className="flex-1 min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
