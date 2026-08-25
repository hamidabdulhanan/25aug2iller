import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import WhatsAppButton from './WhatsAppButton'
import BackToTop from './BackToTop'
import MobileOrderBar from './MobileOrderBar'
import CartDrawer from '../cart/CartDrawer'

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-charcoal-950">
      <Navbar />
      <main className="flex-1 pb-20 md:pb-0">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppButton />
      <BackToTop />
      <MobileOrderBar />
      <CartDrawer />
    </div>
  )
}
