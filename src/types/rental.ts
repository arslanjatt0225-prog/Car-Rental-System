export type CurrencyCode = 'PKR' | 'USD' | 'AED';
export type LanguageCode = 'English' | 'Urdu';
export type RentalMode = 'rent' | 'long-term' | 'corporate';
export type CarCategoryId = 'Economy' | 'Sedan' | 'SUV' | 'Luxury' | 'Family' | 'With Driver';
export type BookingStatus = 'Pending' | 'Confirmed' | 'Active' | 'Completed' | 'Cancelled';
export type PaymentStatus = 'Unpaid' | 'Paid' | 'Partially Paid' | 'Refunded';
export type UserRole = 'customer' | 'admin';
export type InquiryType = 'Quote' | 'Corporate' | 'Long Term' | 'General';
export type InquiryStatus = 'New' | 'In Progress' | 'Resolved';

export type AppRoute =
  | 'home'
  | 'cars'
  | 'car-detail'
  | 'login'
  | 'register'
  | 'account'
  | 'admin';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CarDocument {
  id: string;
  name: string;
  brand: string;
  model: string;
  category: CarCategoryId;
  secondaryCategories: CarCategoryId[];
  registrationNumber: string;
  images: string[];
  seats: number;
  transmission: 'Automatic' | 'Manual';
  fuelType: 'Petrol' | 'Diesel' | 'Hybrid' | 'Electric';
  dailyPricePkr: number;
  weeklyPricePkr: number;
  monthlyPricePkr: number;
  description: string;
  available: boolean;
  withDriverAvailable: boolean;
  featured: boolean;
  locations: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BookingDocument {
  id: string;
  bookingRef: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  carId: string;
  carName: string;
  pickupLocation: string;
  dropoffLocation: string;
  pickupDateTime: string;
  returnDateTime: string;
  rentalDays: number;
  rentalType: RentalMode;
  driverRequired: boolean;
  totalPricePkr: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LocationDocument {
  id: string;
  name: string;
  city: string;
  address: string;
  hours: string;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ReviewDocument {
  id: string;
  customerId: string;
  customerName: string;
  carId: string;
  rating: number;
  reviewText: string;
  createdAt?: unknown;
}

export interface InquiryDocument {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  inquiryType: InquiryType;
  message: string;
  status: InquiryStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}
