import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { CartProvider } from './context/CartContext'
import { BusinessProfileProvider } from './context/BusinessProfileContext'
import { AuthProvider } from './context/AuthContext'
import { AdminAuthProvider } from './context/AdminAuthContext'
import { FavoritesProvider } from './context/FavoritesContext'

import Layout from './components/layout/Layout'
import ScrollToTop from './components/layout/ScrollToTop'
import AdminLayout from './components/admin/AdminLayout'
import ProtectedRoute from './components/admin/ProtectedRoute'
import RoleGate from './components/admin/RoleGate'
import AccountLayout from './components/account/AccountLayout'
import { ADMIN_ROLES } from './config/adminRoles'

import HomePage from './pages/HomePage'
import MenuPage from './pages/MenuPage'
import ProductDetailPage from './pages/ProductDetailPage'
import AboutPage from './pages/AboutPage'
import ContactPage from './pages/ContactPage'
import CheckoutPage from './pages/CheckoutPage'
import OrderConfirmationPage from './pages/OrderConfirmationPage'
import OrderTrackingPage from './pages/OrderTrackingPage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import AccountProfilePage from './pages/account/AccountProfilePage'
import AccountOrdersPage from './pages/account/AccountOrdersPage'
import AccountAddressesPage from './pages/account/AccountAddressesPage'
import AccountFavoritesPage from './pages/account/AccountFavoritesPage'
import NotFoundPage from './pages/NotFoundPage'

import AdminLoginPage from './pages/admin/AdminLoginPage'
import AdminDashboardPage from './pages/admin/AdminDashboardPage'
import AdminOrdersPage from './pages/admin/AdminOrdersPage'
import AdminMenuPage from './pages/admin/AdminMenuPage'
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage'
import AdminTablesPage from './pages/admin/AdminTablesPage'
import AdminRidersPage from './pages/admin/AdminRidersPage'
import AdminTeamPage from './pages/admin/AdminTeamPage'
import AdminReviewsPage from './pages/admin/AdminReviewsPage'
import AdminMessagesPage from './pages/admin/AdminMessagesPage'
import AdminEmployeesPage from './pages/admin/AdminEmployeesPage'
import AdminSettingsPage from './pages/admin/AdminSettingsPage'

export default function App() {
  return (
    <HelmetProvider>
      <BusinessProfileProvider>
        <AuthProvider>
          <AdminAuthProvider>
            <FavoritesProvider>
              <CartProvider>
                <BrowserRouter>
                  <ScrollToTop />
                  <Routes>
                    {/* Customer Routes */}
                    <Route element={<Layout />}>
                      <Route index element={<HomePage />} />
                      <Route path="menu" element={<MenuPage />} />
                      <Route path="menu/:itemId" element={<ProductDetailPage />} />
                      <Route path="about" element={<AboutPage />} />
                      <Route path="contact" element={<ContactPage />} />
                      <Route path="checkout" element={<CheckoutPage />} />
                      <Route path="order-confirmation/:orderNumber" element={<OrderConfirmationPage />} />
                      <Route path="track-order" element={<OrderTrackingPage />} />
                      <Route path="login" element={<LoginPage />} />
                      <Route path="signup" element={<SignupPage />} />
                      <Route path="forgot-password" element={<ForgotPasswordPage />} />
                      <Route path="reset-password" element={<ResetPasswordPage />} />
                      <Route path="account" element={<AccountLayout />}>
                        <Route index element={<AccountProfilePage />} />
                        <Route path="orders" element={<AccountOrdersPage />} />
                        <Route path="addresses" element={<AccountAddressesPage />} />
                        <Route path="favorites" element={<AccountFavoritesPage />} />
                      </Route>
                      <Route path="*" element={<NotFoundPage />} />
                    </Route>

                    {/* Admin Login Route */}
                    <Route path="admin/login" element={<AdminLoginPage />} />

                    {/* Admin Protected Panel */}
                    <Route
                      path="admin"
                      element={
                        <ProtectedRoute>
                          <AdminLayout />
                        </ProtectedRoute>
                      }
                    >
                      <Route index element={<RoleGate allow={ADMIN_ROLES.dashboard}><AdminDashboardPage /></RoleGate>} />
                      <Route path="orders" element={<RoleGate allow={ADMIN_ROLES.orders}><AdminOrdersPage /></RoleGate>} />
                      <Route path="menu" element={<RoleGate allow={ADMIN_ROLES.menu}><AdminMenuPage /></RoleGate>} />
                      <Route path="categories" element={<RoleGate allow={ADMIN_ROLES.categories}><AdminCategoriesPage /></RoleGate>} />
                      <Route path="tables" element={<RoleGate allow={ADMIN_ROLES.tables}><AdminTablesPage /></RoleGate>} />
                      <Route path="riders" element={<RoleGate allow={ADMIN_ROLES.riders}><AdminRidersPage /></RoleGate>} />
                      <Route path="team" element={<RoleGate allow={ADMIN_ROLES.team}><AdminTeamPage /></RoleGate>} />
                      <Route path="reviews" element={<RoleGate allow={ADMIN_ROLES.reviews}><AdminReviewsPage /></RoleGate>} />
                      <Route path="messages" element={<RoleGate allow={ADMIN_ROLES.messages}><AdminMessagesPage /></RoleGate>} />
                      <Route path="employees" element={<RoleGate allow={ADMIN_ROLES.employees}><AdminEmployeesPage /></RoleGate>} />
                      <Route path="settings" element={<RoleGate allow={ADMIN_ROLES.settings}><AdminSettingsPage /></RoleGate>} />
                    </Route>
                  </Routes>
                </BrowserRouter>
              </CartProvider>
            </FavoritesProvider>
          </AdminAuthProvider>
        </AuthProvider>
      </BusinessProfileProvider>
    </HelmetProvider>
  )
}