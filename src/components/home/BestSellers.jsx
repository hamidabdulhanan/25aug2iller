import { useEffect, useState } from 'react'
import { getBestsellers } from '../../services/menuService'
import SectionHeading from '../ui/SectionHeading'
import MenuItemCard from '../menu/MenuItemCard'

export default function BestSellers() {
  const [bestsellers, setBestsellers] = useState([])

  useEffect(() => {
    getBestsellers().then(setBestsellers)
  }, [])

  if (bestsellers.length === 0) return null

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
      <SectionHeading
        eyebrow="Fan Favorites"
        title="Our Bestsellers"
        description="Automatically pulled from the menu — whatever's ranked highest, shows up here first."
      />
      <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        {bestsellers.slice(0, 8).map((item) => (
          <MenuItemCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  )
}
