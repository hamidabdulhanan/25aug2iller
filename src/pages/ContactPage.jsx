import { Phone, Mail, MapPin } from 'lucide-react'
import SEO from '../components/seo/SEO'
import ContactForm from '../components/contact/ContactForm'
import HoursTable from '../components/contact/HoursTable'
import Card from '../components/ui/Card'
import { business } from '../data/business'
import { useBusinessProfile } from '../context/BusinessProfileContext'

export default function ContactPage() {
  const { name, phone, whatsappNumber, mapEmbedUrl } = useBusinessProfile()
  return (
    <>
      <SEO
        title="Contact Us"
        description={`Get in touch with ${name} — call, WhatsApp, or send us a message.`}
        path="/contact"
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <span className="text-amber-500 text-xs font-bold uppercase tracking-[0.2em]">Get In Touch</span>
        <h1 className="font-display text-4xl text-cream-50 mt-2 mb-10">Contact Us</h1>

        <div className="grid lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 flex flex-col gap-6">
            <Card className="p-6">
              <ContactForm />
            </Card>
          </div>

          <div className="lg:col-span-2 flex flex-col gap-6">
            <Card className="p-6 flex flex-col gap-4">
              <a
                href={`tel:${phone}`}
                className="flex items-center gap-3 text-cream-100 hover:text-amber-400"
              >
                <Phone size={18} className="text-amber-500" /> {phone}
              </a>
              <a
                href={`mailto:${business.email}`}
                className="flex items-center gap-3 text-cream-100 hover:text-amber-400"
              >
                <Mail size={18} className="text-amber-500" /> {business.email}
              </a>
              <div className="flex items-start gap-3 text-cream-100">
                <MapPin size={18} className="text-amber-500 mt-0.5 shrink-0" />
                {business.branch.address}
              </div>
              {whatsappNumber && (
                <a
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 text-center py-2.5 rounded-full bg-success-500 text-cream-50 font-semibold text-sm"
                >
                  Chat on WhatsApp
                </a>
              )}
            </Card>

            <Card className="p-6">
              <h3 className="text-cream-50 font-semibold mb-3">Working Hours</h3>
              <HoursTable />
            </Card>

            <div className="rounded-[var(--radius-card)] overflow-hidden border border-charcoal-700/60 aspect-video">
              <iframe
                title="Restaurant location map"
                src={mapEmbedUrl}
                className="w-full h-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
