import { useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ChevronLeft, CheckCircle2 } from 'lucide-react'
import SEO from '../components/seo/SEO'
import ProductGallery from '../components/product/ProductGallery'
import VariantSelector from '../components/product/VariantSelector'
import AddonsSelector from '../components/product/AddonsSelector'
import QuantitySelector from '../components/product/QuantitySelector'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { getItemById } from '../services/menuService'
import { toppings } from '../data/toppings'
import { formatCurrency } from '../utils/formatCurrency'
import { buildCartLine } from '../utils/cartLine'
import { useCart } from '../context/CartContext'

export default function ProductDetailPage() {
  const { itemId } = useParams()
  const navigate = useNavigate()
  const { addItem, openDrawer } = useCart()
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)

  const [sizeId, setSizeId] = useState(undefined)
  const [addonIds, setAddonIds] = useState([])
  const [quantity, setQuantity] = useState(1)
  const [justAdded, setJustAdded] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    getItemById(itemId).then((found) => {
      if (!active) return
      setItem(found)
      setSizeId(found?.sizes?.[0]?.id)
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [itemId])

  const selectedSize = item?.sizes?.find((s) => s.id === sizeId)
  const selectedAddons = useMemo(
    () => toppings.filter((t) => addonIds.includes(t.id)),
    [addonIds]
  )

  const unitPrice = useMemo(() => {
    if (!item) return 0
    return (
      item.basePrice +
      (selectedSize?.priceDelta || 0) +
      selectedAddons.reduce((sum, a) => sum + a.price, 0)
    )
  }, [item, selectedSize, selectedAddons])

  if (loading) {
    return <p className="text-cream-500 text-center py-24">Loading…</p>
  }

  if (!item) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-2xl text-cream-50 mb-3">Item not found</h1>
        <Link to="/menu" className="text-amber-500 hover:underline">
          Back to menu
        </Link>
      </div>
    )
  }

  const toggleAddon = (topping) => {
    setAddonIds((prev) =>
      prev.includes(topping.id) ? prev.filter((id) => id !== topping.id) : [...prev, topping.id]
    )
  }

  const handleAddToCart = () => {
    const line = buildCartLine({ item, size: selectedSize, addons: selectedAddons, quantity })
    addItem(line)
    setJustAdded(true)
    setTimeout(() => setJustAdded(false), 1800)
    // Straight into "your order so far" — no separate cart page to hunt for.
    openDrawer()
  }

  return (
    <>
      <SEO title={item.name} description={item.description} path={`/menu/${item.id}`} />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-cream-500 hover:text-cream-100 text-sm mb-6"
        >
          <ChevronLeft size={16} /> Back
        </button>

        <div className="grid md:grid-cols-2 gap-10">
          <ProductGallery image={item.image} name={item.name} />

          <div className="flex flex-col gap-6">
            <div>
              {item.isBestseller && <Badge variant="bestseller" className="mb-3">Bestseller</Badge>}
              <h1 className="font-display text-3xl text-cream-50">{item.name}</h1>
              <p className="text-cream-300 mt-2 leading-relaxed">{item.description}</p>
            </div>

            <VariantSelector
              sizes={item.sizes}
              basePrice={item.basePrice}
              selectedId={sizeId}
              onChange={(size) => setSizeId(size.id)}
            />

            <AddonsSelector toppings={toppings} selectedIds={addonIds} onToggle={toggleAddon} />

            <div className="flex items-center justify-between pt-2 border-t border-charcoal-700/60">
              <QuantitySelector quantity={quantity} onChange={setQuantity} />
              <span className="font-display text-2xl text-amber-500 font-semibold">
                {formatCurrency(unitPrice * quantity)}
              </span>
            </div>

            <Button size="lg" onClick={handleAddToCart} className="w-full">
              {justAdded ? (
                <>
                  <CheckCircle2 size={18} /> Added to Cart
                </>
              ) : (
                'Add To Cart'
              )}
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}
