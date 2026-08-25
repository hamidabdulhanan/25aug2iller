import { MapPin, Clock, Phone } from 'lucide-react'
import SectionHeading from '../ui/SectionHeading'
import { business } from '../../data/business'
import { useBusinessProfile } from '../../context/BusinessProfileContext'

export default function BranchLocation() {
  const { phone, mapEmbedUrl } = useBusinessProfile()
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
      <SectionHeading eyebrow="Find Us" title={business.branch.name} />
      <div className="mt-10 grid lg:grid-cols-2 gap-6">
        <div className="rounded-[var(--radius-card)] overflow-hidden border border-charcoal-700/60 aspect-video">
          <iframe
            title="Restaurant location map"
            src={mapEmbedUrl}
            className="w-full h-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
        <div className="flex flex-col justify-center gap-5">
          <div className="flex items-start gap-3">
            <MapPin size={20} className="text-amber-500 mt-0.5 shrink-0" />
            <p className="text-cream-100">{business.branch.address}</p>
          </div>
          <div className="flex items-start gap-3">
            <Clock size={20} className="text-amber-500 mt-0.5 shrink-0" />
            <p className="text-cream-100">{business.hours.display}</p>
          </div>
          <div className="flex items-start gap-3">
            <Phone size={20} className="text-amber-500 mt-0.5 shrink-0" />
            <a href={`tel:${phone}`} className="text-cream-100 hover:text-amber-400">
              {phone}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
