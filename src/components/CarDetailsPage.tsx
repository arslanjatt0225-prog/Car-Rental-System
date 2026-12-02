import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CarFront,
  CheckCircle2,
  CircleArrowDown,
  Fuel,
  MapPin,
  ShieldCheck,
  Star,
  UserCheck,
  Users,
} from 'lucide-react';
import { formatCurrency, formatLocationLabel } from '../data/rentalData';
import {
  AvailabilityConflictError,
  calculateRentalPricing,
  createAtomicBooking,
  getDateKeysInRange,
  subscribeCarBookedDates,
  subscribeCarReviews,
  submitCustomerReview,
} from '../lib/rentalService';
import { useAuth } from '../contexts/AuthContext';
import {
  BookingDocument,
  CarDocument,
  CurrencyCode,
  LocationDocument,
  RentalMode,
  ReviewDocument,
} from '../types/rental';

interface CarDetailsPageProps {
  car: CarDocument;
  locations: LocationDocument[];
  currency: CurrencyCode;
  onBack: () => void;
  onRequireAuth: () => void;
  onBookingComplete: (booking: BookingDocument) => void;
}

function defaultDateStr(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

export const CarDetailsPage: React.FC<CarDetailsPageProps> = ({
  car,
  locations,
  currency,
  onBack,
  onRequireAuth,
  onBookingComplete,
}) => {
  const { user, userProfile } = useAuth();
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [failedImageIndices, setFailedImageIndices] = useState<number[]>([]);
  const [bookedDates, setBookedDates] = useState<string[]>([]);
  const [reviews, setReviews] = useState<ReviewDocument[]>([]);

  // Booking form state
  const activeLocations = locations.filter((l) => l.active);
  const [pickupLocation, setPickupLocation] = useState(
    activeLocations[0] ? formatLocationLabel(activeLocations[0]) : 'Lahore — Gulberg III'
  );
  const [dropoffLocation, setDropoffLocation] = useState(
    activeLocations[1]
      ? formatLocationLabel(activeLocations[1])
      : 'Lahore — Allama Iqbal Airport'
  );
  const [pickupDate, setPickupDate] = useState(defaultDateStr(1));
  const [pickupTime, setPickupTime] = useState('10:00');
  const [returnDate, setReturnDate] = useState(defaultDateStr(4));
  const [returnTime, setReturnTime] = useState('10:00');
  const [rentalType, setRentalType] = useState<RentalMode>('rent');
  const [driverRequired, setDriverRequired] = useState(car.category === 'With Driver');
  const [customerName, setCustomerName] = useState(userProfile?.fullName || '');
  const [customerPhone, setCustomerPhone] = useState(userProfile?.phone || '');
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingDocument | null>(null);

  // Review form state
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewBusy, setReviewBusy] = useState(false);
  const [reviewMsg, setReviewMsg] = useState<string | null>(null);

  useEffect(() => {
    setCustomerName(userProfile?.fullName || '');
    setCustomerPhone(userProfile?.phone || '');
  }, [userProfile]);

  useEffect(() => {
    setActiveImageIdx(0);
    setFailedImageIndices([]);
    setConfirmedBooking(null);
    setBookingError(null);
    setDriverRequired(car.category === 'With Driver');
    const unsubDates = subscribeCarBookedDates(car.id, setBookedDates);
    const unsubReviews = subscribeCarReviews(car.id, setReviews);
    return () => {
      unsubDates();
      unsubReviews();
    };
  }, [car.id, car.category]);

  const requestedDateKeys = useMemo(
    () => getDateKeysInRange(pickupDate, returnDate),
    [pickupDate, returnDate]
  );

  const conflictingDates = useMemo(
    () => requestedDateKeys.filter((d) => bookedDates.includes(d)),
    [requestedDateKeys, bookedDates]
  );

  const pricing = useMemo(
    () =>
      calculateRentalPricing(
        car,
        `${pickupDate}T${pickupTime}`,
        `${returnDate}T${returnTime}`,
        rentalType,
        driverRequired
      ),
    [car, pickupDate, pickupTime, returnDate, returnTime, rentalType, driverRequired]
  );

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return null;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError(null);

    if (!user) {
      onRequireAuth();
      return;
    }
    if (!car.available) {
      setBookingError('This vehicle is currently marked unavailable by the fleet team.');
      return;
    }
    if (returnDate < pickupDate) {
      setBookingError('Return date cannot be earlier than pickup date.');
      return;
    }
    if (conflictingDates.length > 0) {
      setBookingError(
        `This vehicle is already booked on ${conflictingDates[0]}. Please select available dates.`
      );
      return;
    }
    if (!customerName.trim() || customerPhone.replace(/\D/g, '').length < 10) {
      setBookingError('Please provide your full name and a valid phone number.');
      return;
    }

    setSubmitting(true);
    try {
      const booking = await createAtomicBooking({
        customerId: user.uid,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: user.email || userProfile?.email || 'customer@carrentpk.com',
        car,
        pickupLocation,
        dropoffLocation,
        pickupDateTime: `${pickupDate}T${pickupTime}`,
        returnDateTime: `${returnDate}T${returnTime}`,
        rentalType,
        driverRequired,
      });
      setConfirmedBooking(booking);
      onBookingComplete(booking);
    } catch (err) {
      if (err instanceof AvailabilityConflictError) {
        setBookingError(err.message);
      } else {
        setBookingError(
          err instanceof Error ? err.message : 'Unable to complete booking right now.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onRequireAuth();
      return;
    }
    if (reviewText.trim().length < 4) {
      setReviewMsg('Please write at least a short comment (4+ characters).');
      return;
    }
    setReviewBusy(true);
    setReviewMsg(null);
    try {
      await submitCustomerReview({
        customerId: user.uid,
        customerName: userProfile?.fullName || user.displayName || 'Verified Customer',
        carId: car.id,
        rating,
        reviewText: reviewText.trim(),
      });
      setReviewText('');
      setReviewMsg('Thank you! Your review has been published.');
    } catch (err) {
      setReviewMsg(err instanceof Error ? err.message : 'Failed to post review.');
    } finally {
      setReviewBusy(false);
    }
  };

  return (
    <div className="bg-[#F3F6FA] min-h-[80vh] pb-14">
      {/* Breadcrumb Bar */}
      <div className="bg-[#061A3A] text-white py-5">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FFC400] hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Fleet</span>
          </button>
          <span className="text-xs text-white/75">
            {car.brand} · {car.model} · Reg #{car.registrationNumber}
          </span>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Gallery, Specs, Pricing Table & Reviews */}
        <div className="lg:col-span-7 space-y-6">
          {/* Gallery Card */}
          <div className="bg-white rounded-2xl border border-slate-200/85 overflow-hidden shadow-[0_6px_22px_rgba(6,26,58,0.06)] animate-crpk-fade-up">
            <div className="relative aspect-[16/10] bg-[#F3F6FA]">
              {!car.images?.[activeImageIdx] || failedImageIndices.includes(activeImageIdx) ? (
                <div className="w-full h-full flex flex-col items-center justify-center bg-[#F3F6FA] text-[#061A3A]/50">
                  <CarFront className="w-16 h-16 mb-2 text-[#061A3A]/30" />
                  <span className="text-sm font-semibold">{car.name}</span>
                </div>
              ) : (
                <img
                  src={car.images[activeImageIdx] || car.images[0]}
                  alt={car.name}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImageIndices((prev) =>
                      prev.includes(activeImageIdx) ? prev : [...prev, activeImageIdx]
                    )
                  }
                  className={`w-full h-full object-cover ${
                    car.category === 'With Driver' ? 'object-[center_18%]' : 'object-center'
                  }`}
                />
              )}
              {!car.available && (
                <span className="absolute top-4 left-4 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded">
                  Currently Unavailable
                </span>
              )}
            </div>
            {car.images.length > 1 && (
              <div className="p-3 flex items-center gap-2 overflow-x-auto bg-white border-t border-slate-100">
                {car.images.map((img, i) => (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => setActiveImageIdx(i)}
                    className={`w-20 h-14 rounded-lg overflow-hidden border-2 transition-all duration-150 cursor-pointer shrink-0 ${
                      i === activeImageIdx
                        ? 'border-[#FFC400] shadow-xs scale-[1.02]'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    {failedImageIndices.includes(i) ? (
                      <div className="w-full h-full flex items-center justify-center bg-[#F3F6FA]">
                        <CarFront className="w-5 h-5 text-[#061A3A]/40" />
                      </div>
                    ) : (
                      <img
                        src={img}
                        alt={`${car.name} view ${i + 1}`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImageIndices((prev) => (prev.includes(i) ? prev : [...prev, i]))
                        }
                        className={`w-full h-full object-cover ${
                          car.category === 'With Driver' ? 'object-[center_18%]' : 'object-center'
                        }`}
                      />
                    )}
                  </button>
                ))}
              </div>
            )}

            <div className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#061A3A]">
                    {car.name}
                  </h1>
                  <p className="text-sm text-[#0B2347]/75 mt-0.5">
                    {car.brand} {car.model} · {car.category}
                  </p>
                </div>
                {avgRating && (
                  <div className="flex items-center gap-1.5 text-sm font-bold text-[#061A3A] bg-[#F3F6FA] px-3 py-1.5 rounded-lg">
                    <Star className="w-4 h-4 fill-[#FFC400] text-[#FFC400]" />
                    <span className="tabular-nums">{avgRating}</span>
                    <span className="text-xs text-[#0B2347]/65">({reviews.length})</span>
                  </div>
                )}
              </div>

              <p className="text-sm text-[#0B2347]/85 leading-relaxed mb-5">
                {car.description}
              </p>

              {/* Specs Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                <div className="bg-[#F3F6FA] rounded-xl p-3">
                  <Users className="w-4 h-4 text-[#E0A800] mb-1" />
                  <p className="text-[11px] text-[#0B2347]/70">Capacity</p>
                  <p className="font-bold text-sm text-[#061A3A]">{car.seats} Seats</p>
                </div>
                <div className="bg-[#F3F6FA] rounded-xl p-3">
                  <CircleArrowDown className="w-4 h-4 text-[#E0A800] mb-1" />
                  <p className="text-[11px] text-[#0B2347]/70">Transmission</p>
                  <p className="font-bold text-sm text-[#061A3A]">{car.transmission}</p>
                </div>
                <div className="bg-[#F3F6FA] rounded-xl p-3">
                  <Fuel className="w-4 h-4 text-[#E0A800] mb-1" />
                  <p className="text-[11px] text-[#0B2347]/70">Fuel Type</p>
                  <p className="font-bold text-sm text-[#061A3A]">{car.fuelType}</p>
                </div>
                <div className="bg-[#F3F6FA] rounded-xl p-3">
                  <UserCheck className="w-4 h-4 text-[#E0A800] mb-1" />
                  <p className="text-[11px] text-[#0B2347]/70">Chauffeur</p>
                  <p className="font-bold text-sm text-[#061A3A]">
                    {car.withDriverAvailable ? 'Available' : 'Self-Drive Only'}
                  </p>
                </div>
              </div>

              {/* Rate Tiers */}
              <div className="grid grid-cols-3 gap-3">
                <div className="border border-slate-200 rounded-xl p-3 text-center">
                  <p className="text-[11px] font-bold uppercase text-[#0B2347]/65">Daily Rate</p>
                  <p className="font-display text-base sm:text-lg font-extrabold text-[#061A3A] tabular-nums mt-0.5">
                    {formatCurrency(car.dailyPricePkr, currency)}
                  </p>
                </div>
                <div className="border border-[#FFC400]/60 bg-[#FFC400]/5 rounded-xl p-3 text-center">
                  <p className="text-[11px] font-bold uppercase text-[#0B2347]/75">Weekly Rate</p>
                  <p className="font-display text-base sm:text-lg font-extrabold text-[#D99B00] tabular-nums mt-0.5">
                    {formatCurrency(car.weeklyPricePkr, currency)}
                  </p>
                </div>
                <div className="border border-slate-200 rounded-xl p-3 text-center">
                  <p className="text-[11px] font-bold uppercase text-[#0B2347]/65">Monthly Rate</p>
                  <p className="font-display text-base sm:text-lg font-extrabold text-[#061A3A] tabular-nums mt-0.5">
                    {formatCurrency(car.monthlyPricePkr, currency)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Upcoming Booked Dates Indicator */}
          {bookedDates.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200/85 p-5 shadow-[0_6px_22px_rgba(6,26,58,0.06)]">
              <h2 className="font-display text-base font-extrabold text-[#061A3A] mb-2">
                Currently Reserved Dates
              </h2>
              <p className="text-xs text-[#0B2347]/75 mb-3">
                These dates are locked by confirmed or pending reservations in Firestore:
              </p>
              <div className="flex flex-wrap gap-2">
                {bookedDates.slice(0, 14).map((dateStr) => (
                  <span
                    key={dateStr}
                    className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 px-2.5 py-1 rounded tabular-nums"
                  >
                    {dateStr}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Customer Reviews */}
          <div className="bg-white rounded-2xl border border-slate-200/85 p-6 shadow-[0_6px_22px_rgba(6,26,58,0.06)]">
            <h2 className="font-display text-lg font-extrabold text-[#061A3A] mb-4">
              Verified Customer Reviews ({reviews.length})
            </h2>

            <form onSubmit={handleReviewSubmit} className="mb-6 bg-[#F3F6FA] rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#061A3A]">Rate this vehicle:</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() => setRating(starVal)}
                      className="p-0.5 cursor-pointer"
                      aria-label={`Rate ${starVal} stars`}
                    >
                      <Star
                        className={`w-5 h-5 ${
                          starVal <= rating
                            ? 'fill-[#FFC400] text-[#FFC400]'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={2}
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder={
                  user
                    ? 'Share your experience with condition, comfort, and service...'
                    : 'Sign in to post a review...'
                }
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-[#07152E] focus:outline-none focus:border-[#FFC400]"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                {reviewMsg ? (
                  <span className="text-xs font-semibold text-[#061A3A]">{reviewMsg}</span>
                ) : (
                  <span className="text-xs text-[#0B2347]/60">
                    Reviews are stored securely in Firestore.
                  </span>
                )}
                <button
                  type="submit"
                  disabled={reviewBusy}
                  className="bg-[#061A3A] hover:bg-[#0B2347] text-white font-bold text-xs px-4 py-2 rounded-full cursor-pointer disabled:opacity-60"
                >
                  {reviewBusy ? 'Submitting...' : user ? 'Post Review' : 'Sign In to Review'}
                </button>
              </div>
            </form>

            {reviews.length === 0 ? (
              <p className="text-sm text-[#0B2347]/70">
                No reviews yet for {car.name}. Be the first to review after your trip!
              </p>
            ) : (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="border border-slate-100 rounded-xl p-4 bg-[#F3F6FA]/50"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-sm text-[#061A3A]">
                        {rev.customerName}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= rev.rating
                                ? 'fill-[#FFC400] text-[#FFC400]'
                                : 'text-slate-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-[#0B2347]/85">{rev.reviewText}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Live Booking Calculator & Atomic Submission */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 animate-crpk-fade-up-delay">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_14px_34px_rgba(6,26,58,0.1)] overflow-hidden">
            <div className="bg-[#061A3A] px-6 py-4 text-white">
              <h2 className="font-display text-lg font-extrabold">
                Reserve {car.name}
              </h2>
              <p className="text-xs text-[#FFC400]">
                Atomic availability check · Instant booking confirmation
              </p>
            </div>

            {confirmedBooking ? (
              <div className="p-6 text-center">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-display text-xl font-extrabold text-[#061A3A] mb-1">
                  Booking Confirmed!
                </h3>
                <p className="text-xs text-[#0B2347]/75 mb-4">
                  Reference: <span className="font-bold">{confirmedBooking.bookingRef}</span>
                </p>
                <div className="bg-[#F3F6FA] rounded-xl p-4 text-left text-xs space-y-2 mb-5">
                  <div className="flex justify-between">
                    <span>Duration</span>
                    <span className="font-bold">{confirmedBooking.rentalDays} days</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Status</span>
                    <span className="font-bold text-amber-700">{confirmedBooking.status}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total</span>
                    <span className="font-bold text-[#061A3A] tabular-nums">
                      {formatCurrency(confirmedBooking.totalPricePkr, currency)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmedBooking(null)}
                  className="w-full bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm py-3 rounded-full cursor-pointer"
                >
                  Book Another Date
                </button>
              </div>
            ) : (
              <form onSubmit={handleBookSubmit} className="p-6 space-y-4">
                {/* Rental Plan */}
                <div className="grid grid-cols-3 gap-1.5 bg-[#F3F6FA] p-1 rounded-xl">
                  {(
                    [
                      { id: 'rent', label: 'Daily' },
                      { id: 'long-term', label: 'Long Term' },
                      { id: 'corporate', label: 'Corporate' },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setRentalType(mode.id)}
                      className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        rentalType === mode.id
                          ? 'bg-[#FFC400] text-[#07152E] shadow-xs'
                          : 'text-[#0B2347] hover:bg-white'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>

                {/* Pickup & Drop-off Locations */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#0B2347]/75 mb-1">
                      Pickup Location
                    </label>
                    <div className="flex items-center bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2">
                      <MapPin className="w-4 h-4 text-[#E0A800] mr-2 shrink-0" />
                      <select
                        value={pickupLocation}
                        onChange={(e) => setPickupLocation(e.target.value)}
                        className="w-full bg-transparent text-xs font-semibold text-[#07152E] focus:outline-none cursor-pointer"
                      >
                        {activeLocations.map((loc) => {
                          const label = formatLocationLabel(loc);
                          return (
                            <option key={loc.id} value={label}>
                              {label}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#0B2347]/75 mb-1">
                      Drop-off Location
                    </label>
                    <div className="flex items-center bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2">
                      <MapPin className="w-4 h-4 text-[#E0A800] mr-2 shrink-0" />
                      <select
                        value={dropoffLocation}
                        onChange={(e) => setDropoffLocation(e.target.value)}
                        className="w-full bg-transparent text-xs font-semibold text-[#07152E] focus:outline-none cursor-pointer"
                      >
                        {activeLocations.map((loc) => {
                          const label = formatLocationLabel(loc);
                          return (
                            <option key={loc.id} value={label}>
                              {label}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Dates & Times */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#0B2347]/75 mb-1">
                      Pickup Date &amp; Time
                    </label>
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center bg-[#F3F6FA] border border-slate-200 rounded-lg px-2.5 py-2">
                        <Calendar className="w-3.5 h-3.5 text-[#E0A800] mr-1.5 shrink-0" />
                        <input
                          type="date"
                          value={pickupDate}
                          onChange={(e) => setPickupDate(e.target.value)}
                          className="w-full bg-transparent text-xs font-medium focus:outline-none tabular-nums"
                        />
                      </div>
                      <input
                        type="time"
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                        className="bg-[#F3F6FA] border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-medium focus:outline-none tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#0B2347]/75 mb-1">
                      Return Date &amp; Time
                    </label>
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center bg-[#F3F6FA] border border-slate-200 rounded-lg px-2.5 py-2">
                        <Calendar className="w-3.5 h-3.5 text-[#E0A800] mr-1.5 shrink-0" />
                        <input
                          type="date"
                          min={pickupDate}
                          value={returnDate}
                          onChange={(e) => setReturnDate(e.target.value)}
                          className="w-full bg-transparent text-xs font-medium focus:outline-none tabular-nums"
                        />
                      </div>
                      <input
                        type="time"
                        value={returnTime}
                        onChange={(e) => setReturnTime(e.target.value)}
                        className="bg-[#F3F6FA] border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-medium focus:outline-none tabular-nums"
                      />
                    </div>
                  </div>
                </div>

                {/* Live Availability Warning */}
                {conflictingDates.length > 0 && (
                  <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    Conflict detected: {car.name} is already booked on {conflictingDates.join(', ')}.
                  </p>
                )}

                {/* Chauffeur Checkbox */}
                {car.withDriverAvailable && (
                  <label className="flex items-center justify-between bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2.5 cursor-pointer">
                    <span className="flex items-center gap-2 text-xs font-bold text-[#061A3A]">
                      <UserCheck className="w-4 h-4 text-[#E0A800]" />
                      <span>Include Professional Chauffeur</span>
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold text-[#0B2347]/70 tabular-nums">
                        +{formatCurrency(1500, currency)}/day
                      </span>
                      <input
                        type="checkbox"
                        checked={driverRequired}
                        onChange={(e) => setDriverRequired(e.target.checked)}
                        className="w-4 h-4 accent-[#061A3A]"
                      />
                    </div>
                  </label>
                )}

                {/* Customer Contact */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#0B2347]/75 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium focus:outline-none focus:border-[#FFC400]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#0B2347]/75 mb-1">
                      Phone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+92 300 1234567"
                      className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium focus:outline-none focus:border-[#FFC400] tabular-nums"
                    />
                  </div>
                </div>

                {/* Pricing Breakdown */}
                <div className="bg-[#061A3A] text-white rounded-xl p-4 space-y-1.5 text-xs">
                  <div className="flex justify-between text-white/80">
                    <span>
                      Base Rental ({pricing.rentalDays}{' '}
                      {pricing.rentalDays === 1 ? 'day' : 'days'})
                    </span>
                    <span className="tabular-nums font-semibold">
                      {formatCurrency(pricing.baseRentalPkr, currency)}
                    </span>
                  </div>
                  {pricing.driverTotalPkr > 0 && (
                    <div className="flex justify-between text-white/80">
                      <span>Chauffeur Service</span>
                      <span className="tabular-nums font-semibold">
                        {formatCurrency(pricing.driverTotalPkr, currency)}
                      </span>
                    </div>
                  )}
                  {pricing.discountLabel && (
                    <p className="text-[11px] text-[#FFC400] font-bold">
                      {pricing.discountLabel}
                    </p>
                  )}
                  <div className="pt-2 border-t border-white/15 flex items-baseline justify-between">
                    <span className="font-bold text-sm">Total Price</span>
                    <span className="font-display text-xl font-extrabold text-[#FFC400] tabular-nums">
                      {formatCurrency(pricing.totalPricePkr, currency)}
                    </span>
                  </div>
                </div>

                {bookingError && (
                  <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {bookingError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting || !car.available || conflictingDates.length > 0}
                  className="group/btn w-full inline-flex items-center justify-center gap-2 bg-[#FFC400] hover:bg-[#EFB400] disabled:bg-slate-200 disabled:text-slate-500 text-[#07152E] font-bold text-sm py-3 rounded-full shadow-[0_6px_18px_rgba(255,196,0,0.3)] hover:shadow-[0_10px_24px_rgba(255,196,0,0.42)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
                >
                  <span>
                    {submitting
                      ? 'Confirming Reservation...'
                      : user
                      ? 'Confirm Booking'
                      : 'Sign In to Confirm Booking'}
                  </span>
                  {!submitting && (
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                  )}
                </button>

                <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#0B2347]/65">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#E0A800]" />
                  <span>Verified Firestore transaction prevents double booking</span>
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
