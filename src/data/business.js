// Central business config. Every component pulls contact/hours info
// from here instead of hardcoding it, so a real launch only requires
// editing this one file.
//
// name: placeholder — confirm/replace with your actual registered
// brand name before launch. Phone, hours, and branch are from the brief.
export const business = {
  name: 'Bhara Kahu Pizza Co.', // TODO: confirm real brand name
  tagline: 'Wood-fired pizza, made fresh for Bhara Kahu',
  phone: '0330-9999005',
  whatsappNumber: '923309999005', // international format, no + or spaces
  email: 'hello@example.com', // TODO: replace with real business email
  branch: {
    name: 'Bhara Kahu Branch',
    address: 'Bhara Kahu, Islamabad, Pakistan', // TODO: add exact street address
    mapEmbedUrl:
      'https://www.google.com/maps?q=Bhara+Kahu,+Islamabad&output=embed',
    lat: 33.7877,
    lng: 73.1815,
  },
  hours: {
    display: 'Daily 11:00 AM – 03:00 AM',
    table: [
      { days: 'Sunday – Thursday', time: '11:00 AM – 03:00 AM' },
      { days: 'Friday', time: '11:00 AM – 01:15 PM, 01:45 PM – 03:00 AM' },
      { days: 'Saturday', time: '11:00 AM – 03:00 AM' },
    ],
  },
  social: {
    facebook: '#', // TODO: real links
    instagram: '#',
    tiktok: '#',
  },
  seo: {
    keywords: [
      'Pizza in Bhara Kahu',
      'Best Pizza in Islamabad',
      'Pizza Delivery Bhara Kahu',
      'Fast Food Bhara Kahu',
    ],
  },
}
