// Mirrors the `coupons` table.
export const coupons = [
  {
    id: 'cpn-welcome10',
    code: 'WELCOME10',
    discountType: 'percentage', // 'percentage' | 'fixed'
    discountValue: 10,
    minimumOrder: 1000,
    expiryDate: '2026-12-31',
    active: true,
  },
  {
    id: 'cpn-flat150',
    code: 'FLAT150',
    discountType: 'fixed',
    discountValue: 150,
    minimumOrder: 1500,
    expiryDate: '2026-12-31',
    active: true,
  },
]

export const findActiveCoupon = (code) =>
  coupons.find(
    (c) => c.code.toLowerCase() === code.trim().toLowerCase() && c.active
  )
