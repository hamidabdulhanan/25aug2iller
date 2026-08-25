import { useEffect, useMemo, useState } from 'react'
import SEO from '../components/seo/SEO'
import SearchBar from '../components/menu/SearchBar'
import CategoryFilter from '../components/menu/CategoryFilter'
import SortDropdown from '../components/menu/SortDropdown'
import MenuItemCard from '../components/menu/MenuItemCard'
import { getAllCategories } from '../services/categoryService'
import { getAllItems } from '../services/menuService'
import { business } from '../data/business'
import { SearchX } from 'lucide-react'

export default function MenuPage() {
  const [allItems, setAllItems] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [categoryId, setCategoryId] = useState('all')
  const [sort, setSort] = useState('default')

  useEffect(() => {
    let active = true
    Promise.all([getAllItems(), getAllCategories()])
      .then(([items, cats]) => {
        if (!active) return
        setAllItems(items)
        setCategories(cats)
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  const filtered = useMemo(() => {
    let items = allItems.filter((item) => item.status === 'active')

    if (categoryId !== 'all') {
      items = items.filter((item) => item.categoryId === categoryId)
    }
    if (query.trim()) {
      const q = query.trim().toLowerCase()
      items = items.filter(
        (item) =>
          item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)
      )
    }

    switch (sort) {
      case 'price-asc':
        return [...items].sort((a, b) => a.basePrice - b.basePrice)
      case 'price-desc':
        return [...items].sort((a, b) => b.basePrice - a.basePrice)
      case 'name-asc':
        return [...items].sort((a, b) => a.name.localeCompare(b.name))
      default:
        return items
    }
  }, [allItems, query, categoryId, sort])

  return (
    <>
      <SEO
        title="Menu"
        description={`Browse the full menu at ${business.name} — pizzas, sides, deals, and more.`}
        path="/menu"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-display text-3xl sm:text-4xl text-cream-50 mb-6">Our Menu</h1>

        <div className="flex flex-col gap-4 sticky top-16 z-30 bg-charcoal-950/95 backdrop-blur py-4 -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <SearchBar value={query} onChange={setQuery} />
            </div>
            <SortDropdown value={sort} onChange={setSort} />
          </div>
          <CategoryFilter categories={categories} activeId={categoryId} onChange={setCategoryId} />
        </div>

        {loading ? (
          <p className="text-cream-500 text-center py-20">Loading menu…</p>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 text-center py-20">
            <SearchX size={28} className="text-amber-500" />
            <p className="text-cream-300">No items match your search.</p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filtered.map((item) => (
              <MenuItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
