import SEO from '../components/seo/SEO'
import StoryBlock from '../components/about/StoryBlock'
import TeamSection from '../components/about/TeamSection'
import ImageWithFallback from '../components/ui/ImageWithFallback'
import { business } from '../data/business'

export default function AboutPage() {
  return (
    <>
      <SEO
        title="About Us"
        description={`Learn the story behind ${business.name} — quality pizza made fresh in Bhara Kahu.`}
        path="/about"
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 flex flex-col gap-14">
        <div>
          <span className="text-amber-500 text-xs font-bold uppercase tracking-[0.2em]">About Us</span>
          <h1 className="font-display text-4xl text-cream-50 mt-2">{business.name}</h1>
        </div>

        <StoryBlock eyebrow="Our Story" title="How it started">
          {business.name} opened its doors in Bhara Kahu with one goal: bring
          genuinely fresh, wood-fired pizza to the neighborhood — made to
          order, never sitting under a heat lamp. {/* TODO: replace with your real founding story */}
        </StoryBlock>

        <div className="grid sm:grid-cols-2 gap-8">
          <StoryBlock eyebrow="Our Mission" title="Mission">
            Serve quality food made from fresh ingredients, delivered fast, at
            a price that doesn't compromise on either.
          </StoryBlock>
          <StoryBlock eyebrow="Our Vision" title="Vision">
            To become Bhara Kahu's go-to pizza destination — known as much for
            consistency as for taste.
          </StoryBlock>
        </div>

        <div>
          <span className="text-amber-500 text-xs font-bold uppercase tracking-[0.2em]">Gallery</span>
          <h2 className="font-display text-2xl text-cream-50 mt-2 mb-5">Our Kitchen &amp; Restaurant</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="aspect-video rounded-2xl overflow-hidden border border-charcoal-700/60">
              <ImageWithFallback
                src="/images/about/kitchen.jpg"
                alt="Restaurant kitchen"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="aspect-video rounded-2xl overflow-hidden border border-charcoal-700/60">
              <ImageWithFallback
                src="/images/about/dining-area.jpg"
                alt="Restaurant dining area"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      <TeamSection />
    </>
  )
}
