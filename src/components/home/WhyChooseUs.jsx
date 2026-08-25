import { Leaf, Zap, ShieldCheck, Wallet } from 'lucide-react'
import SectionHeading from '../ui/SectionHeading'
import Card from '../ui/Card'

const POINTS = [
  { icon: Leaf, title: 'Fresh Ingredients', desc: 'Dough made daily, toppings sourced fresh each morning.' },
  { icon: Zap, title: 'Fast Delivery', desc: 'Hot pizza at your door in 15-20 minutes, on average.' },
  { icon: ShieldCheck, title: 'Hygienic Kitchen', desc: 'Strict cleanliness standards from prep to plating.' },
  { icon: Wallet, title: 'Affordable Prices', desc: 'Premium quality without the premium markup.' },
]

export default function WhyChooseUs() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
      <SectionHeading eyebrow="The Difference" title="Why Choose Us" align="center" />
      <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {POINTS.map(({ icon: Icon, title, desc }) => (
          <Card key={title} className="p-6 text-center flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center">
              <Icon size={22} className="text-amber-500" />
            </div>
            <h3 className="font-display text-lg text-cream-50">{title}</h3>
            <p className="text-cream-500 text-sm leading-relaxed">{desc}</p>
          </Card>
        ))}
      </div>
    </section>
  )
}
