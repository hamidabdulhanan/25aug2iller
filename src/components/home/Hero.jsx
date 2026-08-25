import { Link } from 'react-router-dom'
import Button from '../ui/Button'
import ImageWithFallback from '../ui/ImageWithFallback'
import { business } from '../../data/business'

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(80% 60% at 50% 0%, rgba(245,154,0,0.16) 0%, transparent 60%), var(--color-charcoal-950)',
        }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-20 md:pt-24 md:pb-28 grid md:grid-cols-2 gap-12 items-center">
        <div className="flex flex-col gap-6">
          <span className="inline-flex w-fit items-center gap-2 text-amber-500 text-xs font-bold uppercase tracking-[0.2em]">
            <span className="w-8 h-px bg-amber-500" /> {business.branch.name}
          </span>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-cream-50 leading-[1.05]">
            Wood-fired pizza,
            <br />
            made fresh for <span className="text-amber-500">Bhara Kahu</span>
          </h1>
          <p className="text-cream-300 text-lg max-w-md leading-relaxed">
            Hand-stretched dough, char-grilled toppings, and a crust worth
            fighting your friends over — delivered hot, every time.
          </p>
          <div className="flex flex-wrap gap-4 mt-2">
            <Link to="/menu">
              <Button size="lg">Order Now</Button>
            </Link>
            <Link to="/menu">
              <Button variant="secondary" size="lg">
                View Menu
              </Button>
            </Link>
          </div>
        </div>

        <div className="relative">
          <div className="aspect-square rounded-[2rem] overflow-hidden bg-charcoal-800 border border-charcoal-700/60 relative">
            <ImageWithFallback
              src="/images/hero/hero-pizza.jpg"
              alt="Fresh wood-fired pizza topped with melted cheese and toppings"
              className="w-full h-full object-cover"
              loading="eager"
            />
          </div>
          <div className="absolute -bottom-5 -left-5 bg-charcoal-800 border border-charcoal-700 rounded-2xl px-5 py-4 shadow-xl hidden sm:block">
            <p className="text-amber-500 font-display text-2xl font-semibold leading-none">15-20 min</p>
            <p className="text-cream-500 text-xs mt-1">Average delivery time</p>
          </div>
        </div>
      </div>
    </section>
  )
}
