import { Link } from 'react-router-dom'
import Card from '../ui/Card'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import ImageWithFallback from '../ui/ImageWithFallback'
import FavoriteButton from './FavoriteButton'
import { formatCurrency } from '../../utils/formatCurrency'

export default function MenuItemCard({ item }) {
  return (
    <Card className="group overflow-hidden flex flex-col h-full hover:border-amber-500/40 transition-colors">
      <Link to={`/menu/${item.id}`} className="block relative aspect-[4/3] overflow-hidden">
        <ImageWithFallback
          src={item.image}
          alt={item.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {item.isBestseller && (
          <Badge variant="bestseller" className="absolute top-3 left-3">
            Bestseller
          </Badge>
        )}
        <FavoriteButton itemId={item.id} className="absolute top-3 right-3" />
      </Link>
      <div className="p-4 flex flex-col gap-2 flex-1">
        <h3 className="font-display text-lg text-cream-50 leading-tight">{item.name}</h3>
        <p className="text-cream-500 text-sm line-clamp-2 flex-1">{item.description}</p>
        <div className="flex items-center justify-between pt-2">
          <span className="text-amber-500 font-semibold">
            {item.sizes ? `From ${formatCurrency(item.basePrice)}` : formatCurrency(item.basePrice)}
          </span>
          <Link to={`/menu/${item.id}`}>
            <Button size="sm">Add</Button>
          </Link>
        </div>
      </div>
    </Card>
  )
}
