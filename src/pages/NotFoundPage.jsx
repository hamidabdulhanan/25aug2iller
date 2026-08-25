import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'

export default function NotFoundPage() {
  return (
    <div className="max-w-md mx-auto px-4 py-28 text-center flex flex-col items-center gap-4">
      <span className="font-display text-6xl text-amber-500">404</span>
      <h1 className="font-display text-2xl text-cream-50">Page not found</h1>
      <p className="text-cream-500 text-sm">
        Looks like this slice went missing.
      </p>
      <Link to="/">
        <Button>Back to Home</Button>
      </Link>
    </div>
  )
}
