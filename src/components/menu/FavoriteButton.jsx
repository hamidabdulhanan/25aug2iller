// Heart toggle used on menu item cards. Signed-out visitors get sent
// to /login instead of silently failing — favorites only make sense
// tied to an account.
import { Heart } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useFavorites } from '../../context/FavoritesContext'

export default function FavoriteButton({ itemId, className = '' }) {
  const { session } = useAuth()
  const navigate = useNavigate()
  const { isFavorite, toggleFavorite } = useFavorites()
  const active = isFavorite(itemId)

  const handleClick = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!session) {
      navigate('/login')
      return
    }
    toggleFavorite(itemId)
  }

  return (
    <button
      onClick={handleClick}
      aria-label={active ? 'Remove from favorites' : 'Add to favorites'}
      className={`w-8 h-8 rounded-full bg-charcoal-950/70 backdrop-blur flex items-center justify-center hover:scale-110 transition-transform ${className}`}
    >
      <Heart size={15} className={active ? 'fill-error-500 text-error-500' : 'text-cream-50'} />
    </button>
  )
}
