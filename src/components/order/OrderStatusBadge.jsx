import Badge from '../ui/Badge'

const VARIANT_MAP = {
  Pending: 'neutral',
  Confirmed: 'neutral',
  Preparing: 'neutral',
  Ready: 'bestseller',
  'Out For Delivery': 'success',
  Delivered: 'success',
  Cancelled: 'error',
}

export default function OrderStatusBadge({ status }) {
  return <Badge variant={VARIANT_MAP[status] || 'neutral'}>{status}</Badge>
}
