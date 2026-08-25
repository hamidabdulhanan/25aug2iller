import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { getMyFavoriteIds } from '../../services/favoriteService'
import { getItemsByIds } from '../../services/menuService'
import MenuItemCard from '../../components/menu/MenuItemCard'
import Button from '../../components/ui/Button'

export default function AccountFavoritesPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getMyFavoriteIds()
      .then((ids) => getItemsByIds(ids))
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-cream-500 text-sm py-10">Loading…</p>

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 text-center py-16 border border-dashed border-charcoal-700 rounded-2xl">
        <Heart size={26} className="text-amber-500" />
        <p className="text-cream-300 text-sm">
          No favorites yet — tap the heart on any menu item to save it here.
        </p>
        <Link to="/menu">
          <Button size="sm">Browse Menu</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
      {items.map((item) => (
        <MenuItemCard key={item.id} item={item} />
      ))}
    </div>
  )
}
