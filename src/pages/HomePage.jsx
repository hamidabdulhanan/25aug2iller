import SEO, { localBusinessSchema } from '../components/seo/SEO'
import Hero from '../components/home/Hero'
import DealsStrip from '../components/home/DealsStrip'
import BestSellers from '../components/home/BestSellers'
import WhyChooseUs from '../components/home/WhyChooseUs'
import ReviewsSection from '../components/home/ReviewsSection'
import FoodGallery from '../components/home/FoodGallery'
import BranchLocation from '../components/home/BranchLocation'
import CrustDivider from '../components/ui/CrustDivider'
import { business } from '../data/business'

export default function HomePage() {
  return (
    <>
      <SEO
        title={`${business.name} — Pizza Delivery in Bhara Kahu`}
        description="Fresh, wood-fired pizza in Bhara Kahu, Islamabad. Order online for fast delivery or pickup."
        path="/"
        schema={localBusinessSchema()}
      />
      <Hero />
      <DealsStrip />
      <BestSellers />
      <CrustDivider />
      <WhyChooseUs />
      <ReviewsSection />
      <FoodGallery />
      <CrustDivider flip />
      <BranchLocation />
    </>
  )
}
