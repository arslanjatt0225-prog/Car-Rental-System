export type CurrencyCode = 'PKR' | 'USD' | 'AED';
export type LanguageCode = 'English' | 'Urdu';
export type RentalMode = 'rent' | 'long-term' | 'corporate';
export type CarCategoryId = 'Economy' | 'Sedan' | 'SUV' | 'Luxury' | 'Family' | 'With Driver';

export interface CarItem {
  id: string;
  name: string;
  category: CarCategoryId;
  secondaryCategories?: CarCategoryId[];
  seats: number;
  transmission: 'Automatic' | 'Manual';
  pricePerDayPkr: number;
  image: string;
  featured: boolean;
  locations: string[];
  driverAvailable: boolean;
  fuelType: string;
  ac: boolean;
}

export interface CategoryItem {
  id: CarCategoryId;
  label: string;
  image?: string;
  visualType?: 'photo' | 'economy-svg' | 'driver-svg';
  subtitle: string;
}

export interface LocationOption {
  id: string;
  city: string;
  label: string;
  address: string;
  hours: string;
}

export const HERO_IMAGE = '/src/assets/images/hero_lahore_sedan_1796188820467.jpg';
export const PROMO_IMAGE = '/src/assets/images/promo_mountain_road_1796188822518.jpg';

export const CAR_IMAGES = {
  corolla: '/src/assets/images/car_corolla_white_1796188820740.jpg',
  civic: '/src/assets/images/car_civic_sedan_1796188820000.jpg',
  fortuner: '/src/assets/images/car_fortuner_suv_1796188821235.jpg',
  brv: '/src/assets/images/car_brv_family_1796188821817.jpg',
} as const;

export const LOCATIONS: LocationOption[] = [
  {
    id: 'lahore-gulberg',
    city: 'Lahore',
    label: 'Lahore — Gulberg III',
    address: 'Main Boulevard, Gulberg III, Lahore',
    hours: 'Open 24/7',
  },
  {
    id: 'lahore-airport',
    city: 'Lahore',
    label: 'Lahore — Allama Iqbal Airport',
    address: 'Arrivals Terminal, Allama Iqbal International Airport, Lahore',
    hours: 'Open 24/7',
  },
  {
    id: 'lahore-dha',
    city: 'Lahore',
    label: 'Lahore — DHA Phase 5',
    address: 'Sector K Commercial, DHA Phase 5, Lahore',
    hours: '08:00 AM – 11:00 PM',
  },
  {
    id: 'islamabad-airport',
    city: 'Islamabad',
    label: 'Islamabad — International Airport',
    address: 'Airport Arrival Concourse, Islamabad',
    hours: 'Open 24/7',
  },
  {
    id: 'islamabad-bluearea',
    city: 'Islamabad',
    label: 'Islamabad — Blue Area (F-6)',
    address: 'Jinnah Avenue, Blue Area, Islamabad',
    hours: '08:00 AM – 11:00 PM',
  },
  {
    id: 'karachi-airport',
    city: 'Karachi',
    label: 'Karachi — Jinnah Airport',
    address: 'Terminal 1 Arrivals, Jinnah International Airport, Karachi',
    hours: 'Open 24/7',
  },
  {
    id: 'karachi-clifton',
    city: 'Karachi',
    label: 'Karachi — Clifton Block 4',
    address: 'Marine Promenade, Clifton Block 4, Karachi',
    hours: '08:00 AM – 11:00 PM',
  },
  {
    id: 'rawalpindi-saddar',
    city: 'Rawalpindi',
    label: 'Rawalpindi — Saddar',
    address: 'Kashmir Road, Saddar, Rawalpindi',
    hours: '08:00 AM – 10:00 PM',
  },
  {
    id: 'faisalabad',
    city: 'Faisalabad',
    label: 'Faisalabad — Peoples Colony',
    address: 'Satiana Road, Peoples Colony No. 1, Faisalabad',
    hours: '08:00 AM – 10:00 PM',
  },
  {
    id: 'multan',
    city: 'Multan',
    label: 'Multan — Cantt',
    address: 'Abdali Road, Multan Cantt',
    hours: '08:00 AM – 10:00 PM',
  },
];

export const CATEGORIES: CategoryItem[] = [
  {
    id: 'Economy',
    label: 'Economy',
    visualType: 'economy-svg',
    subtitle: 'Fuel-efficient city rides',
  },
  {
    id: 'Sedan',
    label: 'Sedan',
    image: CAR_IMAGES.corolla,
    visualType: 'photo',
    subtitle: 'Executive daily comfort',
  },
  {
    id: 'SUV',
    label: 'SUV',
    image: CAR_IMAGES.fortuner,
    visualType: 'photo',
    subtitle: '4x4 power & mountain ready',
  },
  {
    id: 'Luxury',
    label: 'Luxury',
    image: CAR_IMAGES.civic,
    visualType: 'photo',
    subtitle: 'Premium executive trim',
  },
  {
    id: 'Family',
    label: 'Family',
    image: CAR_IMAGES.brv,
    visualType: 'photo',
    subtitle: 'Spacious 7-seat versatility',
  },
  {
    id: 'With Driver',
    label: 'With Driver',
    visualType: 'driver-svg',
    subtitle: 'Professional chauffeur service',
  },
];

export const FLEET_CARS: CarItem[] = [
  {
    id: 'toyota-corolla',
    name: 'Toyota Corolla',
    category: 'Sedan',
    secondaryCategories: ['Economy', 'With Driver'],
    seats: 5,
    transmission: 'Automatic',
    pricePerDayPkr: 7500,
    image: CAR_IMAGES.corolla,
    featured: true,
    locations: ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Faisalabad', 'Multan'],
    driverAvailable: true,
    fuelType: 'Petrol',
    ac: true,
  },
  {
    id: 'honda-civic',
    name: 'Honda Civic',
    category: 'Luxury',
    secondaryCategories: ['Sedan', 'With Driver'],
    seats: 5,
    transmission: 'Automatic',
    pricePerDayPkr: 8500,
    image: CAR_IMAGES.civic,
    featured: true,
    locations: ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi'],
    driverAvailable: true,
    fuelType: 'Petrol',
    ac: true,
  },
  {
    id: 'toyota-fortuner',
    name: 'Toyota Fortuner',
    category: 'SUV',
    secondaryCategories: ['Luxury', 'With Driver'],
    seats: 7,
    transmission: 'Automatic',
    pricePerDayPkr: 18000,
    image: CAR_IMAGES.fortuner,
    featured: true,
    locations: ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Multan'],
    driverAvailable: true,
    fuelType: 'Diesel',
    ac: true,
  },
  {
    id: 'honda-brv',
    name: 'Honda BR-V',
    category: 'Family',
    secondaryCategories: ['SUV', 'With Driver'],
    seats: 7,
    transmission: 'Automatic',
    pricePerDayPkr: 12000,
    image: CAR_IMAGES.brv,
    featured: true,
    locations: ['Lahore', 'Islamabad', 'Karachi', 'Faisalabad', 'Multan'],
    driverAvailable: true,
    fuelType: 'Petrol',
    ac: true,
  },
  {
    id: 'toyota-yaris-economy',
    name: 'Toyota Yaris ATIV',
    category: 'Economy',
    secondaryCategories: ['Sedan'],
    seats: 5,
    transmission: 'Automatic',
    pricePerDayPkr: 6200,
    image: CAR_IMAGES.corolla,
    featured: false,
    locations: ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Faisalabad', 'Multan'],
    driverAvailable: true,
    fuelType: 'Petrol',
    ac: true,
  },
  {
    id: 'corolla-altis-chauffeur',
    name: 'Corolla Altis (Chauffeur)',
    category: 'With Driver',
    secondaryCategories: ['Sedan', 'Luxury'],
    seats: 5,
    transmission: 'Automatic',
    pricePerDayPkr: 9500,
    image: CAR_IMAGES.corolla,
    featured: false,
    locations: ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi'],
    driverAvailable: true,
    fuelType: 'Petrol',
    ac: true,
  },
  {
    id: 'civic-rs-executive',
    name: 'Honda Civic RS Turbo',
    category: 'Luxury',
    secondaryCategories: ['Sedan', 'With Driver'],
    seats: 5,
    transmission: 'Automatic',
    pricePerDayPkr: 11500,
    image: CAR_IMAGES.civic,
    featured: false,
    locations: ['Lahore', 'Islamabad', 'Karachi'],
    driverAvailable: true,
    fuelType: 'Petrol',
    ac: true,
  },
  {
    id: 'fortuner-legender',
    name: 'Fortuner Legender 4x4',
    category: 'SUV',
    secondaryCategories: ['Luxury', 'Family', 'With Driver'],
    seats: 7,
    transmission: 'Automatic',
    pricePerDayPkr: 22500,
    image: CAR_IMAGES.fortuner,
    featured: false,
    locations: ['Lahore', 'Islamabad', 'Karachi'],
    driverAvailable: true,
    fuelType: 'Diesel',
    ac: true,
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
        body: 'Free rescheduling or cancellation up to 12 hours prior to pickup time with zero hidden penalties.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How CarRent PK protects your booking details',
    items: [
      {
        heading: 'Data Protection',
        body: 'Your contact details, CNIC verification, and itinerary data are encrypted and used strictly for vehicle dispatch and customer support.',
      },
      {
        heading: 'No Third-Party Sharing',
        body: 'CarRent PK never sells or shares personal customer information with external marketing agencies.',
      },
    ],
  },
  faqs: {
    title: 'Frequently Asked Questions',
    subtitle: 'Quick answers about renting with CarRent PK',
    items: [
      {
        heading: 'Can I book a car with a professional driver?',
        body: 'Yes! Every vehicle in our fleet can be booked either self-drive or with a verified, uniformed chauffeur experienced on city and northern routes.',
      },
      {
        heading: 'Do you offer weekly and monthly discounts?',
        body: 'Yes, weekly rentals enjoy up to 15% savings and monthly corporate or personal contracts receive customized discounted rates.',
      },
      {
        heading: 'Is airport pickup available late at night?',
        body: 'Our Lahore, Islamabad, and Karachi airport desks operate 24/7 with flight-tracking for punctual pickups.',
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
