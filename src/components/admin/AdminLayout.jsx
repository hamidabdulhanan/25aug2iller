import { useState } from 'react'
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  ClipboardList,
  MessageSquare,
  LogOut,
  Home,
  UtensilsCrossed,
  Tag,
  Table2,
  Users,
  UserPlus,
  Bike,
  Star,
  Settings,
  Menu as MenuIcon,
  X,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { ADMIN_ROLES } from '../../config/adminRoles'

// `roles: null` means every staff role can see it. Owner and manager
// always see the full panel; other roles get just what's relevant to
// their job — e.g. a waiter doesn't need Settings or Riders.
const LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true, roles: ADMIN_ROLES.dashboard },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList, roles: ADMIN_ROLES.orders },
  { to: '/admin/menu', label: 'Menu Items', icon: UtensilsCrossed, roles: ADMIN_ROLES.menu },
  { to: '/admin/categories', label: 'Categories', icon: Tag, roles: ADMIN_ROLES.categories },
  { to: '/admin/tables', label: 'Tables', icon: Table2, roles: ADMIN_ROLES.tables },
  { to: '/admin/riders', label: 'Riders', icon: Bike, roles: ADMIN_ROLES.riders },
  { to: '/admin/team', label: 'Team', icon: Users, roles: ADMIN_ROLES.team },
  { to: '/admin/reviews', label: 'Reviews', icon: Star, roles: ADMIN_ROLES.reviews },
  { to: '/admin/messages', label: 'Messages', icon: MessageSquare, roles: ADMIN_ROLES.messages },
  { to: '/admin/employees', label: 'Employees', icon: UserPlus, roles: ADMIN_ROLES.employees },
  { to: '/admin/settings', label: 'Settings', icon: Settings, roles: ADMIN_ROLES.settings },
]

const ROLE_LABEL = {
  owner: 'Owner',
  manager: 'Manager',
  waiter: 'Waiter',
  kitchen_staff: 'Kitchen Staff',
  cashier: 'Cashier',
  delivery_rider: 'Delivery Rider',
}

export default function AdminLayout() {
  const { role, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  const visibleLinks = LINKS.filter((l) => !l.roles || l.roles.includes(role))
  // A role with no dashboard access (everyone else) still needs a
  // landing page — send them straight to Orders instead of a blank
  // Dashboard they're not allowed to see.
  const landingTo = visibleLinks[0]?.to || '/admin/orders'

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  const closeMenu = () => setMenuOpen(false)

  const navLinks = (
    <>
      {visibleLinks.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={closeMenu}
          className={({ isActive }) =>
            `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              isActive ? 'bg-amber-500 text-charcoal-950' : 'text-cream-300 hover:bg-charcoal-800'
            }`
          }
        >
          <Icon size={16} /> {label}
        </NavLink>
      ))}
    </>
  )

  const activeLabel =
    LINKS.find((l) => (l.end ? location.pathname === l.to : location.pathname.startsWith(l.to)))?.label || 'Admin'

  return (
    <div className="min-h-screen flex bg-charcoal-950">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-56 shrink-0 border-r border-charcoal-700/60 flex-col p-4 gap-1">
        <div className="px-2 mb-4">
          <span className="font-display text-lg text-cream-50 block">Admin Panel</span>
          <span className="text-cream-500 text-xs">{ROLE_LABEL[role] || role}</span>
        </div>
        {navLinks}
        <div className="mt-auto flex flex-col gap-1">
          <NavLink
            to="/"
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-cream-300 hover:bg-charcoal-800"
          >
            <Home size={16} /> View Site
          </NavLink>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-cream-300 hover:bg-charcoal-800 text-left"
          >
            <LogOut size={16} /> Log Out
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-40 flex items-center justify-between px-4 py-3 bg-charcoal-950 border-b border-charcoal-700/60">
        <div>
          <span className="font-display text-base text-cream-50 block leading-tight">{activeLabel}</span>
          <span className="text-cream-500 text-[11px]">{ROLE_LABEL[role] || role}</span>
        </div>
        <button
          onClick={() => setMenuOpen(true)}
          className="p-2 rounded-lg text-cream-100 hover:bg-charcoal-800"
          aria-label="Open menu"
        >
          <MenuIcon size={20} />
        </button>
      </div>

      {/* Mobile slide-over menu */}
      {menuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/60" onClick={closeMenu} />
          <aside className="relative w-64 max-w-[80vw] bg-charcoal-950 border-r border-charcoal-700/60 flex flex-col p-4 gap-1 overflow-y-auto">
            <div className="flex items-center justify-between px-2 mb-4">
              <span className="font-display text-lg text-cream-50">Admin Panel</span>
              <button onClick={closeMenu} className="p-1.5 rounded-lg text-cream-300 hover:bg-charcoal-800" aria-label="Close menu">
                <X size={18} />
              </button>
            </div>
            {navLinks}
            <div className="mt-auto flex flex-col gap-1 pt-4">
              <NavLink
                to="/"
                onClick={closeMenu}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-cream-300 hover:bg-charcoal-800"
              >
                <Home size={16} /> View Site
              </NavLink>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-cream-300 hover:bg-charcoal-800 text-left"
              >
                <LogOut size={16} /> Log Out
              </button>
            </div>
          </aside>
        </div>
      )}

      <main className="flex-1 p-4 pt-20 sm:p-6 lg:p-8 lg:pt-8 overflow-x-hidden min-w-0">
        <Outlet context={{ landingTo }} />
      </main>
    </div>
  )
}
