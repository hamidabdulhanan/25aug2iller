import { Helmet } from 'react-helmet-async'
import { business } from '../../data/business'

const SITE_URL = 'https://www.example.com' // TODO: replace with real production domain

export default function SEO({
  title,
  description,
  path = '/',
  image = '/images/og-default.jpg',
  schema,
}) {
  const fullTitle = `${title} | ${business.name}`
  const url = `${SITE_URL}${path}`

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />

      {/* Open Graph */}
      <meta property="og:type" content="restaurant.menu" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={`${SITE_URL}${image}`} />
      <meta property="og:site_name" content={business.name} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={`${SITE_URL}${image}`} />

      {schema && <script type="application/ld+json">{JSON.stringify(schema)}</script>}
    </Helmet>
  )
}

export function localBusinessSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: business.name,
    servesCuisine: 'Pizza',
    telephone: business.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: business.branch.address,
      addressLocality: 'Islamabad',
      addressCountry: 'PK',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: business.branch.lat,
      longitude: business.branch.lng,
    },
    openingHours: 'Mo-Su 11:00-03:00',
    url: SITE_URL,
  }
}
