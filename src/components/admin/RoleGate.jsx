// Blocks direct navigation to an admin URL a role isn't allowed to
// see (hiding the nav link isn't enough — someone could still type
// the URL). Bounces them to their own landing page instead.
import { Navigate, useOutletContext } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function RoleGate({ allow, children }) {
  const { role } = useAuth()
  const context = useOutletContext()
  if (allow && !allow.includes(role)) {
    return <Navigate to={context?.landingTo || '/admin/orders'} replace />
  }
  return children
}
