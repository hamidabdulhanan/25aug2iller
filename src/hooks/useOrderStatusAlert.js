// Polls the customer's own order every few seconds (through the same
// secure RPC used for tracking) and rings + shows a banner the moment
// the status changes — this is how the "order is ready" alert reaches
// whatever device/browser tab the customer has this page open on.
//
// Note: this only works while the tab stays open on this device — it's
// not a native push notification, since sending one to an arbitrary
// phone would require a backend push service (VAPID/FCM) which is a
// separate, optional upgrade. This polling approach needs no extra
// backend and keeps the orders table private (no public realtime feed).

import { useEffect, useRef, useState } from 'react'
import { getOrderByNumber } from '../services/orderService'

const MESSAGES = {
  Confirmed: 'Your order has been confirmed!',
  Preparing: 'Your order is now being prepared.',
  Ready: 'Your order is ready!',
  'Out For Delivery': 'Your order is out for delivery!',
  Delivered: 'Your order has been delivered — enjoy!',
  Cancelled: 'Your order was cancelled.',
}

function playChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const now = ctx.currentTime
    ;[880, 1175].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.0001, now + i * 0.18)
      gain.gain.exponentialRampToValueAtTime(0.3, now + i * 0.18 + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.18 + 0.35)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + i * 0.18)
      osc.stop(now + i * 0.18 + 0.4)
    })
  } catch {
    // Web Audio unsupported/blocked — silently skip the sound, banner still shows.
  }
}

export function useOrderStatusAlert(order, setOrder) {
  const [alert, setAlert] = useState(null)
  const statusRef = useRef(order?.status)

  useEffect(() => {
    statusRef.current = order?.status
  }, [order?.id])

  useEffect(() => {
    if (!order?.orderNumber) return undefined
    const interval = setInterval(async () => {
      try {
        const fresh = await getOrderByNumber(order.orderNumber)
        if (fresh && fresh.status !== statusRef.current) {
          statusRef.current = fresh.status
          setOrder(fresh)
          setAlert(MESSAGES[fresh.status] || `Order status updated: ${fresh.status}`)
          playChime()
        }
      } catch {
        // transient network error — try again next tick
      }
    }, 10000)
    return () => clearInterval(interval)
  }, [order?.orderNumber, setOrder])

  return { alert, dismissAlert: () => setAlert(null) }
}
