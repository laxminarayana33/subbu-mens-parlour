export const IMAGE_PRESETS = [
  { label: 'Luxury Parlour Studio', url: './images/hero-salon.jpg' },
  { label: 'Precision Haircut', url: './images/service-haircut.jpg' },
  { label: 'Beard Sculpting Ritual', url: './images/service-beard.jpg' },
  { label: 'Color & Hair Styling', url: './images/service-color.jpg' },
  { label: 'Botanical Spa Facial', url: './images/service-facial.jpg' },
  { label: 'Grooming Tools & Needs', url: './images/gallery-tools.jpg' },
  { label: 'Occasion Styling', url: './images/service-bridal.jpg' },
  { label: 'Founder Portrait', url: './images/owner-portrait.jpg' },
  { label: 'Keratin Gloss & Blowout', url: './images/service-keratin.jpg' },
  { label: 'Wash Lounge & Care Bar', url: './images/gallery-lounge.jpg' },
];

export const DEFAULT_SITE_SETTINGS = {
  brandName: "Subbu Men's Parlour",
  brandTagline: 'Classic Cuts & Grooming Studio',
  heroEyebrow: "Established 2014 · Men's Hair & Beard Craft",
  heroTitle: 'Sharp Cuts, Classic Shaves & Timeless Style',
  heroSubtitle:
    "Step into Subbu Men's Parlour for precision haircuts, artisan beard sculpting, hot-towel shaves, and restorative grooming rituals crafted exclusively for the modern gentleman.",
  heroImage: './images/hero-salon.jpg',
  heroPrimaryCta: 'Book Appointment',
  heroSecondaryCta: 'Explore Services',
  address: '428 Heritage Boulevard, Suite 12, Jubilee Hills, Hyderabad 500033',
  cityShort: 'Jubilee Hills, Hyderabad',
  phone: '+91 98480 22419',
  barberNotificationPhone: '9951665857',
  adminPhone: '9951665857',
  email: 'concierge@subbumensparlour.com',
  hours: [
    { days: 'Mon – Fri', time: '10:00 AM – 8:30 PM' },
    { days: 'Saturday', time: '9:30 AM – 9:00 PM' },
    { days: 'Sunday', time: '11:00 AM – 7:00 PM' },
  ],
  socials: {
    instagram: 'https://instagram.com',
    facebook: 'https://facebook.com',
    twitter: 'https://x.com',
    youtube: 'https://youtube.com',
  },
  copyrightText: "© 2026 Subbu Men's Parlour. All rights reserved.",
  currency: '₹',
};

export const DEFAULT_SERVICES = [
  {
    id: 'srv-signature-cut',
    name: 'Signature Precision Haircut',
    category: 'Haircuts & Styling',
    price: 1200,
    duration: '45 mins',
    featured: true,
    image: './images/service-haircut.jpg',
    description:
      'Personalized style consultation, invigorating scalp cleanse, tailored scissor-over-comb or taper fade cut, and matte or gloss blow-dry finish.',
  },
  {
    id: 'srv-royal-beard',
    name: 'Royal Beard Sculpt & Hot Towel Shave',
    category: 'Beard & Grooming',
    price: 900,
    duration: '40 mins',
    featured: true,
    image: './images/service-beard.jpg',
    description:
      'Eucalyptus steam towel compress, straight-razor line-up, precision beard shaping, chilled botanical mist, and cedarwood beard elixir.',
  },
  {
    id: 'srv-botanical-facial',
    name: 'Charcoal & Botanical Grooming Facial',
    category: 'Spa & Rituals',
    price: 2200,
    duration: '60 mins',
    featured: true,
    image: './images/service-facial.jpg',
    description:
      'Deep pore steam purification, gentle enzyme exfoliation, sculpting facial massage, and calming amber serum hydration.',
  },
  {
    id: 'srv-balayage-color',
    name: 'Natural Hair Color & Gloss',
    category: 'Color & Treatments',
    price: 2800,
    duration: '75 mins',
    featured: false,
    image: './images/service-color.jpg',
    description:
      'Ammonia-free tone blending and dimensional gloss tailored for subtle grey coverage or a fresh, rich natural finish.',
  },
  {
    id: 'srv-keratin-gloss',
    name: 'Keratin Smooth & Blowout Therapy',
    category: 'Color & Treatments',
    price: 4800,
    duration: '120 mins',
    featured: false,
    image: './images/service-keratin.jpg',
    description:
      'Frizz-taming amino-keratin infusion that restores healthy shine, softens coarse hair, and makes daily styling effortless.',
  },
  {
    id: 'srv-bridal-editorial',
    name: 'Groom & Occasion Complete Package',
    category: 'Groom & Events',
    price: 4500,
    duration: '105 mins',
    featured: false,
    image: './images/service-bridal.jpg',
    description:
      'Full executive grooming experience including signature haircut, royal beard sculpt, de-tan facial glow, and event-ready hair styling.',
  },
];

export const DEFAULT_GALLERY = [
  {
    id: 'gal-1',
    title: 'Precision Scissor Craft',
    category: 'Haircuts & Styling',
    caption: 'Bespoke textured taper finished with scissor-over-comb precision.',
    image: './images/service-haircut.jpg',
    featured: true,
  },
  {
    id: 'gal-2',
    title: "The Flagship Men's Parlour",
    category: 'Parlour Interior & Needs',
    caption: 'Arched champagne-brass mirrors, cognac leather chairs, and warm architectural lighting.',
    image: './images/hero-salon.jpg',
    featured: true,
  },
  {
    id: 'gal-3',
    title: 'Hot Towel Beard Ritual',
    category: 'Customer Services',
    caption: 'Relaxing steam-towel sculpt and straight-razor detailing for an immaculate finish.',
    image: './images/service-beard.jpg',
    featured: true,
  },
  {
    id: 'gal-4',
    title: 'Dimensional Hair Styling',
    category: 'Customer Services',
    caption: 'Modern styling and rich natural tone finishing crafted to suit every client.',
    image: './images/service-color.jpg',
    featured: true,
  },
  {
    id: 'gal-5',
    title: 'Artisan Tools & Elixirs',
    category: 'Parlour Interior & Needs',
    caption: 'Japanese forged shears, brass combs, boar-bristle brushes, and botanical serums.',
    image: './images/gallery-tools.jpg',
    featured: true,
  },
  {
    id: 'gal-6',
    title: 'Restorative Spa Suite',
    category: 'Customer Services',
    caption: 'Warm linen compresses and small-batch essential oils in our quiet ritual suite.',
    image: './images/service-facial.jpg',
    featured: true,
  },
  {
    id: 'gal-7',
    title: 'Smooth Keratin Finish',
    category: 'Haircuts & Styling',
    caption: 'Healthy, frizz-free texture with effortless volume and lasting shine.',
    image: './images/service-keratin.jpg',
    featured: false,
  },
  {
    id: 'gal-8',
    title: 'The Botanical Wash Lounge',
    category: 'Parlour Interior & Needs',
    caption: 'Ergonomic reclining wash basins stocked with sulfate-free parlour treatments.',
    image: './images/gallery-lounge.jpg',
    featured: false,
  },
];

export const DEFAULT_OWNER = {
  name: 'Subramanyam "Subbu" Rao',
  role: 'Founder & Master Barber',
  photo: './images/owner-portrait.jpg',
  experience: '16+ Years',
  location: 'Hyderabad · Classic & Modern Barbering',
  quote:
    'A great haircut should never announce itself loudly — it should simply make every gentleman walk out with unmistakable confidence.',
  bio: "With over sixteen years perfecting classic barbering, sharp fades, and traditional hot-towel shaves, Subbu founded Subbu Men's Parlour in 2014 to blend old-world grooming craftsmanship with modern comfort. Every chair, blade, and grooming ritual reflects his personal commitment to precision and hygiene.",
  certifications: [
    "Master Men's Cutting & Fade Specialist Diploma",
    'Artisan Straight-Razor & Hot-Towel Shave Certification',
    'Advanced Men’s Scalp, Hair Care & Grooming Aesthetics',
  ],
  email: 'subbu@subbumensparlour.com',
  phone: '+91 98480 22419',
  instagram: 'https://instagram.com',
};

export const DEFAULT_TRACK_RECORD = [
  { id: 'tr-1', label: 'Years of Excellence', value: '12+', note: 'Serving gentlemen proudly since 2014' },
  { id: 'tr-2', label: 'Happy Clients Served', value: '18,500+', note: '92% returning client retention rate' },
  { id: 'tr-3', label: 'Skilled Barbers & Stylists', value: '14', note: 'Trained in modern & classic cuts' },
  { id: 'tr-4', label: 'Average Client Rating', value: '4.9/5', note: 'Verified across 2,400+ reviews' },
];

export const DEFAULT_MILESTONES = [
  {
    id: 'ms-1',
    year: '2014',
    title: "Subbu Men's Parlour Opens",
    description: 'Opened our intimate three-chair grooming lounge with a commitment to crisp haircuts and traditional razor craftsmanship.',
  },
  {
    id: 'ms-2',
    year: '2018',
    title: 'Expanded Spa & Grooming Wing',
    description: 'Added dedicated hot-towel facial suites, natural hair coloring, and scalp rejuvenation therapies.',
  },
  {
    id: 'ms-3',
    year: '2022',
    title: "Best Men's Grooming Parlour",
    description: 'Recognized locally for interior design, spotless hygiene standards, and precision men’s styling leadership.',
  },
  {
    id: 'ms-4',
    year: '2026',
    title: 'Smart Booking & Flagship Studio',
    description: 'Launched instant dual-confirmed slot booking with real-time confirmation messages for both customer and barber.',
  },
];

export const DEFAULT_TEAM = [
  {
    id: 'tm-1',
    name: 'Subbu (Founder)',
    specialty: 'Signature Fades & Classic Barbering',
    experience: '16 yrs exp',
    phone: '+91 98480 77810',
    image: './images/owner-portrait.jpg',
  },
  {
    id: 'tm-2',
    name: 'Kabir Deshmukh',
    specialty: 'Beard Sculpting & Hot Towel Shaves',
    experience: '9 yrs exp',
    phone: '+91 98480 77812',
    image: './images/service-beard.jpg',
  },
  {
    id: 'tm-3',
    name: 'Arjun Verma',
    specialty: 'Haircuts, Color & Grooming Facials',
    experience: '11 yrs exp',
    phone: '+91 98480 77811',
    image: './images/service-haircut.jpg',
  },
];

export const TIME_SLOTS = [
  '10:00 AM',
  '10:45 AM',
  '11:30 AM',
  '12:15 PM',
  '01:30 PM',
  '02:30 PM',
  '03:30 PM',
  '04:30 PM',
  '05:30 PM',
  '06:30 PM',
  '07:30 PM',
];

const getTomorrowISO = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
};

const getTodayISO = () => new Date().toISOString().split('T')[0];

export const DEFAULT_BOOKINGS = [
  {
    id: 'SMP-1042',
    customerName: 'Aarav Mehta',
    phone: '+91 99081 44512',
    serviceId: 'srv-signature-cut',
    serviceName: 'Signature Precision Haircut',
    price: 1200,
    barberId: 'tm-1',
    barberName: 'Subbu (Founder)',
    barberPhone: '+91 98480 77810',
    date: getTodayISO(),
    timeSlot: '11:30 AM',
    notes: 'Medium fade on sides, textured top.',
    status: 'Confirmed',
    createdAt: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
    customerMessage:
      "Hi Aarav Mehta, your Signature Precision Haircut service is booked for today at 11:30 AM. Ref: SMP-1042. See you at Subbu Men's Parlour!",
    barberMessage:
      'New Booking Alert! Customer Aarav Mehta (+91 99081 44512) booked Signature Precision Haircut on today at 11:30 AM. Ref: SMP-1042.',
  },
  {
    id: 'SMP-1043',
    customerName: 'Karthik Reddy',
    phone: '+91 98490 61209',
    serviceId: 'srv-royal-beard',
    serviceName: 'Royal Beard Sculpt & Hot Towel Shave',
    price: 900,
    barberId: 'tm-1',
    barberName: 'Subbu (Founder)',
    barberPhone: '+91 98480 77810',
    date: getTomorrowISO(),
    timeSlot: '02:30 PM',
    notes: 'Sharp cheek line and hot towel finish.',
    status: 'Confirmed',
    createdAt: new Date(Date.now() - 3600 * 1000 * 1).toISOString(),
    customerMessage: `Hi Karthik Reddy, your Royal Beard Sculpt & Hot Towel Shave service is booked for ${getTomorrowISO()} at 02:30 PM. Ref: SMP-1043. See you at Subbu Men's Parlour!`,
    barberMessage: `New Booking Alert! Customer Karthik Reddy (+91 98490 61209) booked Royal Beard Sculpt & Hot Towel Shave on ${getTomorrowISO()} at 02:30 PM. Ref: SMP-1043.`,
  },
];

export const DEFAULT_MESSAGE_LOG = [
  {
    id: 'msg-101',
    bookingId: 'SMP-1042',
    recipientType: 'Customer',
    recipientName: 'Aarav Mehta',
    recipientPhone: '+91 99081 44512',
    channel: 'SMS & WhatsApp',
    body: DEFAULT_BOOKINGS[0].customerMessage,
    sentAt: DEFAULT_BOOKINGS[0].createdAt,
    status: 'Delivered',
  },
  {
    id: 'msg-102',
    bookingId: 'SMP-1042',
    recipientType: 'Barber',
    recipientName: 'Subbu (Founder)',
    recipientPhone: '+91 98480 77810',
    channel: 'Barber Dispatch Alert',
    body: DEFAULT_BOOKINGS[0].barberMessage,
    sentAt: DEFAULT_BOOKINGS[0].createdAt,
    status: 'Delivered',
  },
];
