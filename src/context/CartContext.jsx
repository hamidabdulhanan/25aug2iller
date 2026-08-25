import { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react'

const CartContext = createContext(null)
const STORAGE_KEY = 'pizza_cart_v1'

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existing = state.find((line) => line.lineId === action.payload.lineId)
      if (existing) {
        return state.map((line) =>
          line.lineId === action.payload.lineId
            ? { ...line, quantity: line.quantity + action.payload.quantity }
            : line
        )
      }
      return [...state, action.payload]
    }
    case 'UPDATE_QUANTITY':
      return state
        .map((line) =>
          line.lineId === action.payload.lineId
            ? { ...line, quantity: action.payload.quantity }
            : line
        )
        .filter((line) => line.quantity > 0)
    case 'REMOVE_ITEM':
      return state.filter((line) => line.lineId !== action.payload.lineId)
    case 'CLEAR_CART':
      return []
    case 'HYDRATE':
      return action.payload
    default:
      return state
  }
}

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, [])
  // The "your order so far / add more / place order" panel — opens
  // automatically right after adding an item, and can be reopened
  // any time from the cart icon or the mobile order bar, so ordering
  // multiple items never means leaving the page to "find the cart".
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY))
      if (Array.isArray(stored)) dispatch({ type: 'HYDRATE', payload: stored })
    } catch {
      // ignore corrupted cart storage
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart))
  }, [cart])

  const addItem = (line) => dispatch({ type: 'ADD_ITEM', payload: line })
  const updateQuantity = (lineId, quantity) =>
    dispatch({ type: 'UPDATE_QUANTITY', payload: { lineId, quantity } })
  const removeItem = (lineId) => dispatch({ type: 'REMOVE_ITEM', payload: { lineId } })
  const clearCart = () => dispatch({ type: 'CLEAR_CART' })

  const itemCount = useMemo(() => cart.reduce((sum, l) => sum + l.quantity, 0), [cart])
  const subtotal = useMemo(
    () => cart.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0),
    [cart]
  )

  const value = {
    cart,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    itemCount,
    subtotal,
    isDrawerOpen,
    openDrawer: () => setIsDrawerOpen(true),
    closeDrawer: () => setIsDrawerOpen(false),
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within a CartProvider')
  return ctx
}
