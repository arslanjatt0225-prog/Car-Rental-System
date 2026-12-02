import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  CheckCircle2,
  MapPin,
  Calendar,
  CarFront,
  UserCheck,
  ShieldCheck,
  Play,
  ArrowRight,
  Phone,
  Lock,
} from 'lucide-react';
import {
  CAR_IMAGES,
  formatCurrency,
  formatLocationLabel,
  HERO_IMAGE,
  INFO_CONTENT,
  PROMO_IMAGE,
} from '../data/rentalData';
import {
  AvailabilityConflictError,
  calculateRentalPricing,
  createAtomicBooking,
  getCarBookedDates,
  getDateKeysInRange,
  submitCustomerInquiry,
} from '../lib/rentalService';
import { useAuth } from '../contexts/AuthContext';
import {
  BookingDocument,
  CarDocument,
  CurrencyCode,
  LocationDocument,
  RentalMode,
} from '../types/rental';
import { SearchCriteria } from './BookingSearchForm';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  cars: CarDocument[];
  locations: LocationDocument[];
  selectedCar: CarDocument | null;
  searchCriteria: SearchCriteria;
  currency: CurrencyCode;
  onRequireAuth: () => void;
  onBookingSuccess?: (booking: BookingDocument) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  cars,
  locations,
  selectedCar,
  searchCriteria,
  currency,
  onRequireAuth,
  onBookingSuccess,
}) => {
  const { user, userProfile } = useAuth();
  const activeLocations = locations.filter((l) => l.active);
  const availableCars = cars.filter((c) => c.available);

  const [carId, setCarId] = useState<string>(
    selectedCar?.id ?? availableCars[0]?.id ?? cars[0]?.id ?? ''
  );
  const [pickupLocation, setPickupLocation] = useState(
    searchCriteria.pickupLocation ||
      (activeLocations[0] ? formatLocationLabel(activeLocations[0]) : '')
  );
  const [dropoffLocation, setDropoffLocation] = useState(
    searchCriteria.dropoffLocation ||
      (activeLocations[1] ? formatLocationLabel(activeLocations[1]) : '')
  );
  const [pickupDate, setPickupDate] = useState(searchCriteria.pickupDate);
  const [pickupTime, setPickupTime] = useState('10:00');
  const [dropoffDate, setDropoffDate] = useState(searchCriteria.dropoffDate);
  const [dropoffTime, setDropoffTime] = useState('10:00');
  const [withDriver, setWithDriver] = useState(false);
  const [rentalMode, setRentalMode] = useState<RentalMode>(searchCriteria.mode);
  const [fullName, setFullName] = useState(userProfile?.fullName || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [email, setEmail] = useState(user?.email || userProfile?.email || '');
  const [bookedDates, setBookedDates] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingDocument | null>(null);

  useEffect(() => {
    if (isOpen) {
      setCarId(selectedCar?.id ?? availableCars[0]?.id ?? cars[0]?.id ?? '');
      setPickupLocation(
        searchCriteria.pickupLocation ||
          (activeLocations[0] ? formatLocationLabel(activeLocations[0]) : '')
      );
      setDropoffLocation(
        searchCriteria.dropoffLocation ||
          (activeLocations[1] ? formatLocationLabel(activeLocations[1]) : '')
      );
      setPickupDate(searchCriteria.pickupDate);
      setDropoffDate(searchCriteria.dropoffDate);
      setRentalMode(searchCriteria.mode);
      setWithDriver(selectedCar?.category === 'With Driver');
      setFullName(userProfile?.fullName || user?.displayName || '');
      setPhone(userProfile?.phone || '');
      setEmail(user?.email || userProfile?.email || '');
      setFormError(null);
      setConfirmedBooking(null);
    }
  }, [isOpen, selectedCar, searchCriteria, user, userProfile]);

  useEffect(() => {
    if (!isOpen || !carId) return;
    let active = true;
    getCarBookedDates(carId)
      .then((dates) => {
        if (active) setBookedDates(dates);
      })
      .catch(() => {
        if (active) setBookedDates([]);
      });
    return () => {
      active = false;
    };
  }, [isOpen, carId]);

  const currentCar = cars.find((c) => c.id === carId) ?? cars[0];

  const conflictingDates = useMemo(() => {
    const keys = getDateKeysInRange(pickupDate, dropoffDate);
    return keys.filter((k) => bookedDates.includes(k));
  }, [pickupDate, dropoffDate, bookedDates]);

  const pricing = useMemo(() => {
    if (!currentCar) {
      return {
        rentalDays: 1,
        baseRentalPkr: 0,
        driverTotalPkr: 0,
        discountLabel: null,
        totalPricePkr: 0,
      };
    }
    return calculateRentalPricing(
      currentCar,
      `${pickupDate}T${pickupTime}`,
      `${dropoffDate}T${dropoffTime}`,
      rentalMode,
      withDriver
    );
  }, [currentCar, pickupDate, pickupTime, dropoffDate, dropoffTime, rentalMode, withDriver]);

  if (!isOpen || !currentCar) return null;

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!user) {
      onRequireAuth();
      return;
    }
    if (!currentCar.available) {
      setFormError(`${currentCar.name} is currently unavailable.`);
      return;
    }
    if (!fullName.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setFormError('Please enter a valid Pakistani or international phone number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (dropoffDate < pickupDate) {
      setFormError('Drop-off date cannot be before pickup date.');
      return;
    }
    if (conflictingDates.length > 0) {
      setFormError(
        `Dates unavailable: ${currentCar.name} is already booked on ${conflictingDates[0]}.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const booking = await createAtomicBooking({
        customerId: user.uid,
        customerName: fullName.trim(),
        customerPhone: phone.trim(),
        customerEmail: email.trim(),
        car: currentCar,
        pickupLocation,
        dropoffLocation,
        pickupDateTime: `${pickupDate}T${pickupTime}`,
        returnDateTime: `${dropoffDate}T${dropoffTime}`,
        rentalType: rentalMode,
        driverRequired: withDriver,
      });
      setConfirmedBooking(booking);
      onBookingSuccess?.(booking);
    } catch (err) {
      if (err instanceof AvailabilityConflictError) {
        setFormError(err.message);
      } else {
        setFormError(
          err instanceof Error ? err.message : 'Unable to save booking in Firestore.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#061A3A]/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="bg-[#061A3A] px-6 py-4 flex items-center justify-between text-white">
          <div>
            <h2 id="booking-modal-title" className="font-display text-lg font-extrabold">
              {confirmedBooking ? 'Reservation Confirmed' : 'Complete Your Car Booking'}
            </h2>
            <p className="text-xs text-white/75">
              CarRent PK · Firestore Atomic Availability Lock &amp; Instant Confirmation
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {confirmedBooking ? (
            <div className="text-center py-4">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-display text-2xl font-extrabold text-[#061A3A] mb-1">
                Thank You, {confirmedBooking.customerName}!
              </h3>
              <p className="text-sm text-[#0B2347]/80 mb-5">
                Your booking has been saved to Firestore. Our dispatch team will contact{' '}
                <span className="font-semibold text-[#061A3A]">
                  {confirmedBooking.customerPhone}
                </span>{' '}
                shortly.
              </p>

              <div className="bg-[#F3F6FA] border border-slate-200 rounded-xl p-4 text-left space-y-2 text-sm mb-6">
                <div className="flex justify-between">
                  <span className="text-[#0B2347]/70">Reference ID</span>
                  <span className="font-bold text-[#061A3A] tabular-nums">
                    {confirmedBooking.bookingRef}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#0B2347]/70">Vehicle</span>
                  <span className="font-bold text-[#061A3A]">{confirmedBooking.carName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#0B2347]/70">Pickup</span>
                  <span className="font-medium text-[#061A3A]">
                    {confirmedBooking.pickupLocation} ({confirmedBooking.pickupDateTime.replace('T', ' ')})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#0B2347]/70">Return</span>
                  <span className="font-medium text-[#061A3A]">
                    {confirmedBooking.dropoffLocation} ({confirmedBooking.returnDateTime.replace('T', ' ')})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#0B2347]/70">Status</span>
                  <span className="font-bold text-amber-700">{confirmedBooking.status}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-200">
                  <span className="font-bold text-[#061A3A]">
                    Total ({confirmedBooking.rentalDays}{' '}
                    {confirmedBooking.rentalDays === 1 ? 'day' : 'days'})
                  </span>
                  <span className="font-display font-extrabold text-[#061A3A] tabular-nums">
                    {formatCurrency(confirmedBooking.totalPricePkr, currency)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm px-8 py-3 rounded-full cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleConfirm} className="space-y-4">
              {!user && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Lock className="w-4 h-4 text-[#E0A800]" />
                    Please sign in to submit and track your booking.
                  </span>
                  <button
                    type="button"
                    onClick={onRequireAuth}
                    className="bg-[#061A3A] text-white font-bold px-3.5 py-1.5 rounded-full cursor-pointer"
                  >
                    Sign In / Register
                  </button>
                </div>
              )}

              {/* Car & Mode Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2347]/75 mb-1">
                    Select Vehicle
                  </label>
                  <div className="relative flex items-center bg-[#F3F6FA] border border-slate-200 rounded-lg">
                    <CarFront className="w-4 h-4 text-[#E0A800] ml-3 shrink-0" />
                    <select
                      value={carId}
                      onChange={(e) => setCarId(e.target.value)}
                      className="w-full bg-transparent py-2.5 px-2 text-sm font-semibold text-[#07152E] focus:outline-none cursor-pointer"
                    >
                      {cars.map((c) => (
                        <option key={c.id} value={c.id} disabled={!c.available}>
                          {c.name} — {formatCurrency(c.dailyPricePkr, currency)}/day
                          {!c.available ? ' (Unavailable)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2347]/75 mb-1">
                    Rental Plan
                  </label>
                  <select
                    value={rentalMode}
                    onChange={(e) => setRentalMode(e.target.value as RentalMode)}
                    className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg py-2.5 px-3 text-sm font-semibold text-[#07152E] focus:outline-none cursor-pointer"
                  >
                    <option value="rent">Standard Rental (Daily/Weekly/Monthly tiers)</option>
                    <option value="long-term">Long Term Rental</option>
                    <option value="corporate">Corporate Rental (-10%)</option>
                  </select>
                </div>
              </div>

              {/* Locations */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2347]/75 mb-1">
                    Pickup Location
                  </label>
                  <div className="relative flex items-center bg-[#F3F6FA] border border-slate-200 rounded-lg">
                    <MapPin className="w-4 h-4 text-[#E0A800] ml-3 shrink-0" />
                    <select
                      value={pickupLocation}
                      onChange={(e) => setPickupLocation(e.target.value)}
                      className="w-full bg-transparent py-2.5 px-2 text-sm font-medium text-[#07152E] focus:outline-none cursor-pointer"
                    >
                      {activeLocations.map((l) => {
                        const label = formatLocationLabel(l);
                        return (
                          <option key={l.id} value={label}>
                            {label}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2347]/75 mb-1">
                    Drop-off Location
                  </label>
                  <div className="relative flex items-center bg-[#F3F6FA] border border-slate-200 rounded-lg">
                    <MapPin className="w-4 h-4 text-[#E0A800] ml-3 shrink-0" />
                    <select
                      value={dropoffLocation}
                      onChange={(e) => setDropoffLocation(e.target.value)}
                      className="w-full bg-transparent py-2.5 px-2 text-sm font-medium text-[#07152E] focus:outline-none cursor-pointer"
                    >
                      {activeLocations.map((l) => {
                        const label = formatLocationLabel(l);
                        return (
                          <option key={l.id} value={label}>
                            {label}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>
              </div>

              {/* Dates, Times & Driver */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2347]/75 mb-1">
                    Pickup Date &amp; Time
                  </label>
                  <div className="space-y-1.5">
                    <div className="flex items-center bg-[#F3F6FA] border border-slate-200 rounded-lg">
                      <Calendar className="w-4 h-4 text-[#E0A800] ml-2.5 shrink-0" />
                      <input
                        type="date"
                        value={pickupDate}
                        onChange={(e) => setPickupDate(e.target.value)}
                        className="w-full bg-transparent py-2 px-2 text-xs font-medium text-[#07152E] focus:outline-none tabular-nums"
                      />
                    </div>
                    <input
                      type="time"
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-medium tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2347]/75 mb-1">
                    Return Date &amp; Time
                  </label>
                  <div className="space-y-1.5">
                    <div className="flex items-center bg-[#F3F6FA] border border-slate-200 rounded-lg">
                      <Calendar className="w-4 h-4 text-[#E0A800] ml-2.5 shrink-0" />
                      <input
                        type="date"
                        min={pickupDate}
                        value={dropoffDate}
                        onChange={(e) => setDropoffDate(e.target.value)}
                        className="w-full bg-transparent py-2 px-2 text-xs font-medium text-[#07152E] focus:outline-none tabular-nums"
                      />
                    </div>
                    <input
                      type="time"
                      value={dropoffTime}
                      onChange={(e) => setDropoffTime(e.target.value)}
                      className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-medium tabular-nums"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={withDriver}
                    onChange={(e) => setWithDriver(e.target.checked)}
                    className="w-4 h-4 accent-[#061A3A] cursor-pointer"
                  />
                  <UserCheck className="w-4 h-4 text-[#E0A800] shrink-0" />
                  <span className="text-xs font-bold text-[#061A3A]">Add Chauffeur</span>
                </label>
              </div>

              {conflictingDates.length > 0 && (
                <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  Unavailable on {conflictingDates.join(', ')} due to an existing reservation.
                </p>
              )}

              {/* Customer Contact */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2347]/75 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Bilal Ahmed"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-[#F3F6FA] border border-slate-200 focus:border-[#FFC400] focus:bg-white rounded-lg px-3 py-2.5 text-sm text-[#07152E] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2347]/75 mb-1">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    placeholder="+92 300 1234567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#F3F6FA] border border-slate-200 focus:border-[#FFC400] focus:bg-white rounded-lg px-3 py-2.5 text-sm text-[#07152E] focus:outline-none tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2347]/75 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#F3F6FA] border border-slate-200 focus:border-[#FFC400] focus:bg-white rounded-lg px-3 py-2.5 text-sm text-[#07152E] focus:outline-none"
                  />
                </div>
              </div>

              {formError && (
                <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {formError}
                </p>
              )}

              <div className="bg-[#061A3A] text-white rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-white/75">
                    Estimated Total ({pricing.rentalDays}{' '}
                    {pricing.rentalDays === 1 ? 'day' : 'days'}
                    {withDriver ? ' + Chauffeur' : ''})
                    {pricing.discountLabel ? ` · ${pricing.discountLabel}` : ''}
                  </p>
                  <p className="font-display text-2xl font-extrabold text-[#FFC400] tabular-nums">
                    {formatCurrency(pricing.totalPricePkr, currency)}
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting || conflictingDates.length > 0 || !currentCar.available}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#FFC400] hover:bg-[#EFB400] disabled:bg-slate-400 text-[#07152E] font-bold text-sm px-6 py-3 rounded-full cursor-pointer disabled:cursor-not-allowed"
                >
                  <span>
                    {submitting
                      ? 'Confirming...'
                      : user
                      ? 'Confirm Booking'
                      : 'Sign In to Book'}
                  </span>
                  {!submitting && <ArrowRight className="w-4 h-4" />}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

interface QuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QuoteModal: React.FC<QuoteModalProps> = ({ isOpen, onClose }) => {
  const [plan, setPlan] = useState<'Quote' | 'Long Term' | 'Corporate' | 'General'>('Quote');
  const [category, setCategory] = useState('Sedan (Corolla / Civic)');
  const [city, setCity] = useState('Lahore');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setSubmitted(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || phone.replace(/\D/g, '').length < 10) {
      setError('Please provide your name and a valid phone number.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await submitCustomerInquiry({
        customerName: name.trim(),
        email: email.trim() || 'guest@carrentpk.com',
        phone: phone.trim(),
        inquiryType: plan,
        message: `Vehicle: ${category} | City: ${city} | Notes: ${
          notes.trim() || 'Requesting weekly/monthly discounted quote.'
        }`,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit inquiry.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#061A3A]/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-modal-title"
    >
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="bg-[#061A3A] px-6 py-4 flex items-center justify-between text-white">
          <div>
            <h2 id="quote-modal-title" className="font-display text-lg font-extrabold">
              Request Weekly &amp; Monthly Quote
            </h2>
            <p className="text-xs text-[#FFC400]">
              Save up to 25% on long-term &amp; northern tour packages
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quote modal"
            className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {submitted ? (
            <div className="text-center py-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="font-display text-xl font-extrabold text-[#061A3A] mb-1">
                Quote Request Saved!
              </h3>
              <p className="text-sm text-[#0B2347]/80 mb-5">
                Our corporate &amp; long-term desk has received your {plan} inquiry for{' '}
                <span className="font-semibold text-[#061A3A]">{category}</span> in {city} and will
                reach out on <span className="font-semibold text-[#061A3A]">{phone}</span>.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm px-6 py-2.5 rounded-full cursor-pointer"
              >
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2347]/75 mb-1">
                    Inquiry Type
                  </label>
                  <select
                    value={plan}
                    onChange={(e) =>
                      setPlan(e.target.value as 'Quote' | 'Long Term' | 'Corporate' | 'General')
                    }
                    className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2.5 text-sm font-medium text-[#07152E] focus:outline-none"
                  >
                    <option value="Quote">Weekly / Monthly Quote</option>
                    <option value="Long Term">Long Term Rental</option>
                    <option value="Corporate">Corporate Fleet Contract</option>
                    <option value="General">Northern Tour Inquiry</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2347]/75 mb-1">
                    City
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2.5 text-sm font-medium text-[#07152E] focus:outline-none"
                  >
                    <option>Lahore</option>
                    <option>Islamabad</option>
                    <option>Karachi</option>
                    <option>Rawalpindi</option>
                    <option>Faisalabad</option>
                    <option>Multan</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2347]/75 mb-1">
                  Vehicle Preference
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2.5 text-sm font-medium text-[#07152E] focus:outline-none"
                >
                  <option>Sedan (Corolla / Civic)</option>
                  <option>SUV (Toyota Fortuner 4x4)</option>
                  <option>Family (Honda BR-V 7-Seater)</option>
                  <option>Economy (Toyota Yaris)</option>
                  <option>Chauffeur-Driven Executive</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2347]/75 mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    placeholder="Full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-[#07152E] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2347]/75 mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    placeholder="+92 300 1234567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-[#07152E] focus:outline-none tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2347]/75 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="you@company.pk"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-[#07152E] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2347]/75 mb-1">
                  Trip Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Share destination, dates, or driver requirements..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2 text-sm text-[#07152E] focus:outline-none"
                />
              </div>

              {error && (
                <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#FFC400] hover:bg-[#EFB400] disabled:opacity-60 text-[#07152E] font-bold text-sm py-3 rounded-full cursor-pointer"
              >
                <span>{busy ? 'Submitting...' : 'Submit Quote Request'}</span>
                {!busy && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBookNow: () => void;
}

export const VideoModal: React.FC<VideoModalProps> = ({
  isOpen,
  onClose,
  onBookNow,
}) => {
  const [activeSlide, setActiveSlide] = useState(0);
  if (!isOpen) return null;

  const chapters = [
    {
      title: 'Lahore & Heritage Executive Pickups',
      desc: '24/7 doorstep delivery across Gulberg, DHA, and Allama Iqbal International Airport.',
      image: HERO_IMAGE,
    },
    {
      title: 'Northern Pakistan Mountain Tours',
      desc: 'Well-maintained 4x4 SUVs and experienced chauffeurs for Hunza, Swat, and Skardu routes.',
      image: PROMO_IMAGE,
    },
    {
      title: 'Uniformed Chauffeur & VIP Protocol',
      desc: 'Verified, professional drivers for corporate delegations, weddings, and executive travel.',
      image: CAR_IMAGES.chauffeur,
    },
  ];

  const current = chapters[activeSlide];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#061A3A]/80 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
    >
      <div className="w-full max-w-2xl bg-[#061A3A] text-white rounded-2xl shadow-2xl overflow-hidden border border-white/15">
        <div className="px-5 py-3.5 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2">
            <Play className="w-4 h-4 text-[#FFC400] fill-[#FFC400]" />
            <h2 id="video-modal-title" className="font-display text-sm sm:text-base font-bold">
              CarRent PK — Fleet &amp; Service Tour
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video preview"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative aspect-video bg-black overflow-hidden">
          <img
            src={current.image}
            alt={current.title}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover ${
              activeSlide === 2 ? 'object-[center_20%]' : 'object-center'
            } opacity-90`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#061A3A] via-[#061A3A]/30 to-transparent flex flex-col justify-end p-6">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#FFC400] mb-1">
              Chapter 0{activeSlide + 1} / 03
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-extrabold mb-1">
              {current.title}
            </h3>
            <p className="text-xs sm:text-sm text-white/85 max-w-lg">{current.desc}</p>
          </div>
        </div>

        <div className="p-4 bg-[#0B2347] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {chapters.map((ch, idx) => (
              <button
                key={ch.title}
                type="button"
                onClick={() => setActiveSlide(idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  activeSlide === idx
                    ? 'bg-[#FFC400] text-[#07152E]'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                0{idx + 1}.{' '}
                {idx === 0
                  ? 'City & Airport'
                  : idx === 1
                  ? 'Northern Routes'
                  : 'With Chauffeur'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onBookNow();
            }}
            className="inline-flex items-center gap-1.5 bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-xs sm:text-sm px-4 py-2 rounded-full cursor-pointer"
          >
            <span>Book This Experience</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

interface InfoModalProps {
  infoKey: keyof typeof INFO_CONTENT | null;
  locations?: LocationDocument[];
  onClose: () => void;
  onBookNow: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({
  infoKey,
  locations,
  onClose,
  onBookNow,
}) => {
  if (!infoKey) return null;
  const content = INFO_CONTENT[infoKey];
  const activeHubs = locations?.filter((l) => l.active) ?? [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#061A3A]/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
    >
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="bg-[#061A3A] px-6 py-4 flex items-center justify-between text-white">
          <div>
            <h2 id="info-modal-title" className="font-display text-lg font-extrabold">
              {content.title}
            </h2>
            <p className="text-xs text-[#FFC400]">{content.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details dialog"
            className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-3 overflow-y-auto">
          {infoKey === 'locations' && activeHubs.length > 0
            ? activeHubs.map((hub) => (
                <div
                  key={hub.id}
                  className="bg-[#F3F6FA] border border-slate-200/80 rounded-xl p-4"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#E0A800] shrink-0" />
                      <h3 className="font-display text-sm font-bold text-[#061A3A]">
                        {hub.city} — {hub.name}
                      </h3>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-700">{hub.hours}</span>
                  </div>
                  <p className="text-xs text-[#0B2347]/80 pl-6">{hub.address}</p>
                </div>
              ))
            : content.items.map((item) => (
                <div
                  key={item.heading}
                  className="bg-[#F3F6FA] border border-slate-200/80 rounded-xl p-4"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <ShieldCheck className="w-4 h-4 text-[#E0A800] shrink-0" />
                    <h3 className="font-display text-sm font-bold text-[#061A3A]">
                      {item.heading}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-[#0B2347]/80 leading-relaxed pl-6">
                    {item.body}
                  </p>
                </div>
              ))}

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
            <a
              href="tel:+923001234567"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#061A3A] hover:text-[#E0A800] tabular-nums"
            >
              <Phone className="w-4 h-4 text-[#E0A800]" />
              <span>24/7 Helpline: +92 300 123 4567</span>
            </a>

            <button
              type="button"
              onClick={() => {
                onClose();
                onBookNow();
              }}
              className="inline-flex items-center gap-2 bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-xs sm:text-sm px-5 py-2.5 rounded-full cursor-pointer"
            >
              <span>Book a Car</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
