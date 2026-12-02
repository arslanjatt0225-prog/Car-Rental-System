import { CarCategoryId, CarDocument, CurrencyCode, LocationDocument } from '../types/rental';

export type { CurrencyCode, LanguageCode, RentalMode, CarCategoryId } from '../types/rental';

export const HERO_IMAGE = '/src/assets/images/hero_lahore_sedan_1796188820467.jpg';
export const PROMO_IMAGE = '/src/assets/images/promo_mountain_road_1796188822518.jpg';

export const CAR_IMAGES = {
  corolla: '/src/assets/images/car_corolla_white_1796188820740.jpg',
  civic: '/src/assets/images/car_civic_sedan_1796188820000.jpg',
  fortuner: '/src/assets/images/car_fortuner_suv_1796188821235.jpg',
  brv: '/src/assets/images/car_brv_family_1796188821817.jpg',
  yaris: '/src/assets/images/car_yaris_economy_1796190664744.jpg',
  civicRs: '/src/assets/images/car_civic_rs_black_1796190665272.jpg',
  fortunerLegender: '/src/assets/images/car_fortuner_legender_1796190665248.jpg',
  luxury: '/src/assets/images/car_luxury_black_sedan_1796190663566.jpg',
  familyMpv: '/src/assets/images/car_family_mpv_1796190666338.jpg',
  chauffeur: '/src/assets/images/car_chauffeur_service_1796190663947.jpg',
} as const;

export const DEFAULT_LOCATIONS: LocationDocument[] = [
  {
    id: 'lahore-gulberg',
    city: 'Lahore',
    name: 'Gulberg III Main Boulevard Hub',
    address: 'Main Boulevard, Gulberg III, Lahore',
    hours: 'Open 24/7',
    active: true,
  },
  {
    id: 'lahore-airport',
    city: 'Lahore',
    name: 'Allama Iqbal International Airport Desk',
    address: 'Arrivals Terminal, Allama Iqbal International Airport, Lahore',
    hours: 'Open 24/7',
    active: true,
  },
  {
    id: 'lahore-dha',
    city: 'Lahore',
    name: 'DHA Phase 5 Commercial Hub',
    address: 'Sector K Commercial, DHA Phase 5, Lahore',
    hours: '08:00 AM – 11:00 PM',
    active: true,
  },
  {
    id: 'islamabad-airport',
    city: 'Islamabad',
    name: 'Islamabad International Airport Counter',
    address: 'Airport Arrival Concourse, Islamabad',
    hours: 'Open 24/7',
    active: true,
  },
  {
    id: 'islamabad-bluearea',
    city: 'Islamabad',
    name: 'Blue Area (F-6) Corporate Desk',
    address: 'Jinnah Avenue, Blue Area, Islamabad',
    hours: '08:00 AM – 11:00 PM',
    active: true,
  },
  {
    id: 'karachi-airport',
    city: 'Karachi',
    name: 'Jinnah International Airport Terminal 1',
    address: 'Terminal 1 Arrivals, Jinnah International Airport, Karachi',
    hours: 'Open 24/7',
    active: true,
  },
  {
    id: 'karachi-clifton',
    city: 'Karachi',
    name: 'Clifton Block 4 Hub',
    address: 'Marine Promenade, Clifton Block 4, Karachi',
    hours: '08:00 AM – 11:00 PM',
    active: true,
  },
  {
    id: 'rawalpindi-saddar',
    city: 'Rawalpindi',
    name: 'Saddar Kashmir Road Hub',
    address: 'Kashmir Road, Saddar, Rawalpindi',
    hours: '08:00 AM – 10:00 PM',
    active: true,
  },
  {
    id: 'faisalabad-peoples',
    city: 'Faisalabad',
    name: 'Peoples Colony No. 1 Hub',
    address: 'Satiana Road, Peoples Colony No. 1, Faisalabad',
    hours: '08:00 AM – 10:00 PM',
    active: true,
  },
  {
    id: 'multan-cantt',
    city: 'Multan',
    name: 'Multan Cantt Abdali Road Hub',
    address: 'Abdali Road, Multan Cantt',
    hours: '08:00 AM – 10:00 PM',
    active: true,
  },
];

export const DEFAULT_CARS: CarDocument[] = [
  {
    id: 'toyota-corolla',
    name: 'Toyota Corolla',
    brand: 'Toyota',
    model: 'Altis Grande 1.8 CVT',
    category: 'Sedan',
    secondaryCategories: ['Economy', 'With Driver'],
    registrationNumber: 'LEA-24-4102',
    images: [CAR_IMAGES.corolla],
    seats: 5,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    dailyPricePkr: 7500,
    weeklyPricePkr: 46500,
    monthlyPricePkr: 175000,
    description:
      'Clean, fuel-efficient pearl white Toyota Corolla Altis ideal for Lahore city travel, motorway commutes, and airport transfers.',
    available: true,
    withDriverAvailable: true,
    featured: true,
    locations: ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Faisalabad', 'Multan'],
  },
  {
    id: 'honda-civic',
    name: 'Honda Civic',
    brand: 'Honda',
    model: 'Oriel 1.5 VTEC Turbo',
    category: 'Luxury',
    secondaryCategories: ['Sedan', 'With Driver'],
    registrationNumber: 'IDC-24-7719',
    images: [CAR_IMAGES.civic],
    seats: 5,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    dailyPricePkr: 8500,
    weeklyPricePkr: 53000,
    monthlyPricePkr: 198000,
    description:
      'Sleek executive Honda Civic with dual-zone climate control, leather interior, and smooth highway cruising.',
    available: true,
    withDriverAvailable: true,
    featured: true,
    locations: ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi'],
  },
  {
    id: 'toyota-fortuner',
    name: 'Toyota Fortuner',
    brand: 'Toyota',
    model: 'Sigma 4 2.8L 4x4',
    category: 'SUV',
    secondaryCategories: ['Luxury', 'With Driver'],
    registrationNumber: 'LHR-25-9001',
    images: [CAR_IMAGES.fortuner],
    seats: 7,
    transmission: 'Automatic',
    fuelType: 'Diesel',
    dailyPricePkr: 18000,
    weeklyPricePkr: 112000,
    monthlyPricePkr: 420000,
    description:
      'Commanding 7-seater 4x4 SUV engineered for corporate protocol, VIP travel, and northern mountain routes.',
    available: true,
    withDriverAvailable: true,
    featured: true,
    locations: ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Multan'],
  },
  {
    id: 'honda-brv',
    name: 'Honda BR-V',
    brand: 'Honda',
    model: 'i-VTEC S 7-Seater',
    category: 'Family',
    secondaryCategories: ['SUV', 'With Driver'],
    registrationNumber: 'KHI-24-3318',
    images: [CAR_IMAGES.brv],
    seats: 7,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    dailyPricePkr: 12000,
    weeklyPricePkr: 74000,
    monthlyPricePkr: 275000,
    description:
      'Spacious 3-row family MPV with rear AC vents and generous luggage room for intercity family trips.',
    available: true,
    withDriverAvailable: true,
    featured: true,
    locations: ['Lahore', 'Islamabad', 'Karachi', 'Faisalabad', 'Multan'],
  },
  {
    id: 'toyota-yaris-economy',
    name: 'Toyota Yaris ATIV',
    brand: 'Toyota',
    model: 'ATIV X 1.5 CVT',
    category: 'Economy',
    secondaryCategories: ['Sedan'],
    registrationNumber: 'LHR-24-2150',
    images: [CAR_IMAGES.yaris],
    seats: 5,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    dailyPricePkr: 6200,
    weeklyPricePkr: 38500,
    monthlyPricePkr: 145000,
    description:
      'Smart, budget-friendly automatic compact sedan offering low fuel consumption and nimble city handling.',
    available: true,
    withDriverAvailable: true,
    featured: false,
    locations: ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Faisalabad', 'Multan'],
  },
  {
    id: 'corolla-altis-chauffeur',
    name: 'Executive Chauffeur Sedan',
    brand: 'Toyota',
    model: 'Altis X 1.6 Automatic · With Driver',
    category: 'With Driver',
    secondaryCategories: ['Sedan', 'Luxury'],
    registrationNumber: 'ISB-24-5520',
    images: [CAR_IMAGES.chauffeur, CAR_IMAGES.corolla],
    seats: 5,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    dailyPricePkr: 9500,
    weeklyPricePkr: 59000,
    monthlyPricePkr: 220000,
    description:
      'Paired with a verified, uniformed CarRent PK chauffeur for stress-free executive meetings and airport transfers.',
    available: true,
    withDriverAvailable: true,
    featured: false,
    locations: ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi'],
  },
  {
    id: 'civic-rs-executive',
    name: 'Honda Civic RS Turbo',
    brand: 'Honda',
    model: 'RS 1.5L Turbocharged',
    category: 'Luxury',
    secondaryCategories: ['Sedan', 'With Driver'],
    registrationNumber: 'LHR-25-1109',
    images: [CAR_IMAGES.civicRs, CAR_IMAGES.luxury],
    seats: 5,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    dailyPricePkr: 11500,
    weeklyPricePkr: 72000,
    monthlyPricePkr: 268000,
    description:
      'Flagship Civic RS with Honda Sensing safety suite, sporty trim, and premium cabin comfort.',
    available: true,
    withDriverAvailable: true,
    featured: false,
    locations: ['Lahore', 'Islamabad', 'Karachi'],
  },
  {
    id: 'fortuner-legender',
    name: 'Fortuner Legender 4x4',
    brand: 'Toyota',
    model: 'Legender 2.8 Diesel',
    category: 'SUV',
    secondaryCategories: ['Luxury', 'Family', 'With Driver'],
    registrationNumber: 'ISB-25-8800',
    images: [CAR_IMAGES.fortunerLegender, CAR_IMAGES.familyMpv],
    seats: 7,
    transmission: 'Automatic',
    fuelType: 'Diesel',
    dailyPricePkr: 22500,
    weeklyPricePkr: 142000,
    monthlyPricePkr: 525000,
    description:
      'Top-of-the-line Fortuner Legender built for VIP delegations, weddings, and Hunza/Skardu expeditions.',
    available: true,
    withDriverAvailable: true,
    featured: false,
    locations: ['Lahore', 'Islamabad', 'Karachi'],
  },
];

export const CURRENCY_RATES: Record<CurrencyCode, { symbol: string; rate: number }> = {
  PKR: { symbol: 'PKR', rate: 1 },
  USD: { symbol: 'USD', rate: 1 / 278 },
  AED: { symbol: 'AED', rate: 1 / 75.7 },
};

export function formatCurrency(amountPkr: number, currency: CurrencyCode): string {
  const { symbol, rate } = CURRENCY_RATES[currency];
  const converted = Math.round(amountPkr * rate);
  return `${symbol} ${converted.toLocaleString('en-US')}`;
}

export function formatLocationLabel(loc: Pick<LocationDocument, 'city' | 'name'>): string {
  return `${loc.city} — ${loc.name}`;
}

export const CATEGORY_LIST: CarCategoryId[] = [
  'Economy',
  'Sedan',
  'SUV',
  'Luxury',
  'Family',
  'With Driver',
];

export interface InfoModalContent {
  title: string;
  subtitle: string;
  items: Array<{ heading: string; body: string }>;
}

export const INFO_CONTENT: Record<string, InfoModalContent> = {
  locations: {
    title: 'Our Rental Hubs Across Pakistan',
    subtitle: '24/7 Airport Desks & City Pickup Centers',
    items: [
      {
        heading: 'Lahore (Head Office & 3 Hubs)',
        body: 'Gulberg III Main Boulevard, Allama Iqbal International Airport Arrivals, and DHA Phase 5 Commercial.',
      },
      {
        heading: 'Islamabad & Rawalpindi',
        body: 'Islamabad International Airport Counter, Blue Area Jinnah Avenue (F-6), and Rawalpindi Saddar.',
      },
      {
        heading: 'Karachi, Faisalabad & Multan',
        body: 'Jinnah International Airport Terminal 1, Clifton Block 4, Peoples Colony Faisalabad, and Multan Cantt.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    subtitle: 'Clear, transparent rental policies across Pakistan',
    items: [
      {
        heading: 'Driver & CNIC Requirements',
        body: 'Valid Pakistani CNIC (or Passport for international travelers) and a valid driving license are required for self-drive rentals.',
      },
      {
        heading: 'Fuel & Mileage Policy',
        body: 'Vehicles are delivered clean with a standard fuel level. Unlimited city mileage on daily bookings; highway plans available for northern trips.',
      },
      {
        heading: 'Cancellations & Modifications',
        body: 'Free rescheduling or cancellation for Pending and Confirmed bookings directly from your My Bookings portal.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How CarRent PK protects your booking details',
    items: [
      {
        heading: 'Data Protection',
        body: 'Your contact details, account profile, and booking itinerary are isolated in Firestore security rules so only you and authorized dispatch admins can view them.',
      },
      {
        heading: 'No Password Storage in Database',
        body: 'Authentication credentials are managed exclusively by Firebase Authentication; passwords are never stored in Firestore.',
      },
    ],
  },
  faqs: {
    title: 'Frequently Asked Questions',
    subtitle: 'Quick answers about renting with CarRent PK',
    items: [
      {
        heading: 'Can I book a car with a professional driver?',
        body: 'Yes! Vehicles marked with driver availability can be booked self-drive or with a verified, uniformed chauffeur.',
      },
      {
        heading: 'How does double-booking prevention work?',
        body: 'Every reservation uses an atomic Firestore transaction that locks your selected dates so two customers cannot book the same car on overlapping dates.',
      },
      {
        heading: 'Do you offer weekly and monthly discounts?',
        body: 'Yes, bookings of 7+ days automatically use our discounted weekly rate, and 30+ days automatically apply our monthly rate.',
      },
    ],
  },
  careers: {
    title: 'Careers at CarRent PK',
    subtitle: 'Join Pakistan’s trusted mobility & fleet team',
    items: [
      {
        heading: 'Fleet Operations Coordinator — Lahore',
        body: 'Manage daily vehicle inspections, dispatch schedules, and airport desk readiness in Gulberg III & Airport.',
      },
      {
        heading: 'Executive Chauffeurs — Lahore & Islamabad',
        body: 'Seeking experienced LTV/HTV licensed drivers with strong knowledge of urban and northern highway routes.',
      },
      {
        heading: 'How to Apply',
        body: 'Send your CV to booking@carrentpk.com with the position title in the subject line.',
      },
    ],
  },
};
