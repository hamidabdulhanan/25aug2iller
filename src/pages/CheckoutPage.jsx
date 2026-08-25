import { useEffect, useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { ShoppingBag, LogIn } from 'lucide-react'
import SEO from '../components/seo/SEO'
import CartItem from '../components/cart/CartItem'
import CartSummary from '../components/cart/CartSummary'
import CouponInput from '../components/checkout/CouponInput'
import CheckoutForm from '../components/checkout/CheckoutForm'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { createOrder } from '../services/orderService'
import { getTables, isValidTableInList } from '../services/tableService'
import { getWaiterCharge } from '../services/settingsService'

export default function CheckoutPage() {
  const { cart, subtotal, clearCart } = useCart()
  const { session, profile } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [tables, setTables] = useState([])
  const [waiterCharge, setWaiterCharge] = useState(0)
  const [coupon, setCoupon] = useState(null)
  const [form, setForm] = useState({
    name: '',
    phone: '',
    orderType: 'delivery',
    tableNumber: '',
    serviceType: '',
    address: '',
    notes: '',
  })
  const [tableError, setTableError] = useState('')
  const [serviceTypeError, setServiceTypeError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  useEffect(() => {
    getTables().then(setTables).catch(() => setTables([]))
    getWaiterCharge().then(setWaiterCharge).catch(() => setWaiterCharge(0))
  }, [])

  // Prefill from the customer's saved profile so they don't have to
  // retype it every order.
  useEffect(() => {
    if (profile) {
      setForm((f) => ({ ...f, name: f.name || profile.name || '', phone: f.phone || profile.phone || '' }))
    }
  }, [profile])

  const discount =
    coupon == null
      ? 0
      : coupon.discountType === 'percentage'
      ? Math.round((subtotal * coupon.discountValue) / 100)
      : coupon.discountValue

  const extraCharges = form.orderType === 'dine-in' && form.serviceType === 'waiter' ? waiterCharge : 0
  const total = Math.max(0, subtotal - discount + extraCharges)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    setServiceTypeError('')

    if (form.orderType === 'dine-in') {
      if (!form.tableNumber) {
        setTableError('Please enter your table number.')
        return
      }
      if (!isValidTableInList(tables, form.tableNumber)) {
        setTableError('Invalid table number — please check with staff or pick another order type.')
        return
      }
      if (!form.serviceType) {
        setServiceTypeError('Please choose Self Service or Waiter Service.')
        return
      }
    }

    setSubmitting(true)
    try {
      const order = await createOrder({
        customer: form,
        items: cart,
        subtotal,
        discount,
        total,
        couponCode: coupon?.code,
        waiterCharge,
      })
      clearCart()
      navigate(`/order-confirmation/${order.orderNumber}`)
    } catch {
      setSubmitError('Something went wrong placing your order — please try again.')
      setSubmitting(false)
    }
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 flex flex-col items-center text-center gap-4">
        <ShoppingBag size={32} className="text-amber-500" />
        <h1 className="font-display text-2xl text-cream-50">Your cart is empty</h1>
        <p className="text-cream-500 text-sm">Add something delicious from the menu first.</p>
        <Link to="/menu">
          <Button>Browse Menu</Button>
        </Link>
      </div>
    )
  }

  // Placing an order requires an account — this also lets the
  // customer track it later from My Account → Order History.
  if (!session) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 flex flex-col items-center text-center gap-4">
        <LogIn size={32} className="text-amber-500" />
        <h1 className="font-display text-2xl text-cream-50">Sign In to Continue</h1>
        <p className="text-cream-500 text-sm">
          Please log in or create an account to place your order — your cart will be right here
          when you're back.
        </p>
        <div className="flex gap-3 mt-2">
          <Link to="/login" state={{ from: location.pathname }}>
            <Button variant="secondary">Log In</Button>
          </Link>
          <Link to="/signup" state={{ from: location.pathname }}>
            <Button>Sign Up</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <>
      <SEO title="Checkout" description="Review your order and check out." path="/checkout" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-display text-3xl text-cream-50 mb-8">Checkout</h1>
        <div className="grid lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3">
            <Card className="p-6">
              <h2 className="text-cream-50 font-semibold mb-2">Delivery Details</h2>
              <CheckoutForm
                form={form}
                onChange={setForm}
                onSubmit={handleSubmit}
                submitting={submitting}
                tableError={tableError}
                setTableError={setTableError}
                tables={tables}
                waiterCharge={waiterCharge}
                serviceTypeError={serviceTypeError}
              />
              {submitError && <p className="text-error-500 text-sm mt-3">{submitError}</p>}
            </Card>
          </div>

          <div className="lg:col-span-2 flex flex-col gap-6">
            <Card className="p-6">
              <h2 className="text-cream-50 font-semibold mb-2">Your Order</h2>
              <div>
                {cart.map((line) => (
                  <CartItem key={line.lineId} line={line} />
                ))}
              </div>
              <div className="mt-4 mb-4">
                <CouponInput subtotal={subtotal} appliedCoupon={coupon} onApply={setCoupon} />
              </div>
              <CartSummary subtotal={subtotal} discount={discount} extraCharge={extraCharges} extraLabel="Waiter Service Charge" />
            </Card>
          </div>
        </div>
      </div>
    </>
  )
}
