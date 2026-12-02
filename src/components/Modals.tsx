import React, { useState, useEffect } from 'react';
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
} from 'lucide-react';
import {
  CarItem,
  CurrencyCode,
  FLEET_CARS,
  HERO_IMAGE,
  INFO_CONTENT,
  LOCATIONS,
  PROMO_IMAGE,
  RentalMode,
  formatCurrency,
} from '../data/rentalData';
import { SearchCriteria } from './BookingSearchForm';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCar: CarItem | null;
  searchCriteria: SearchCriteria;
  currency: CurrencyCode;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  selectedCar,
  searchCriteria,
  currency,
}) => {
  const [carId, setCarId] = useState<string>(selectedCar?.id ?? FLEET_CARS[0].id);
  const [pickupLocation, setPickupLocation] = useState(
    searchCriteria.pickupLocation || LOCATIONS[0].label
  );
  const [dropoffLocation, setDropoffLocation] = useState(
    searchCriteria.dropoffLocation || LOCATIONS[1].label
  );
  const [pickupDate, setPickupDate] = useState(searchCriteria.pickupDate);
  const [dropoffDate, setDropoffDate] = useState(searchCriteria.dropoffDate);
  const [withDriver, setWithDriver] = useState(false);
  const [rentalMode, setRentalMode] = useState<RentalMode>(searchCriteria.mode);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setCarId(selectedCar?.id ?? FLEET_CARS[0].id);
      setPickupLocation(searchCriteria.pickupLocation || LOCATIONS[0].label);
      setDropoffLocation(searchCriteria.dropoffLocation || LOCATIONS[1].label);
      setPickupDate(searchCriteria.pickupDate);
      setDropoffDate(searchCriteria.dropoffDate);
      setRentalMode(searchCriteria.mode);
      setWithDriver(selectedCar?.category === 'With Driver');
      setFormError(null);
      setConfirmedRef(null);
    }
  }, [isOpen, selectedCar, searchCriteria]);

  if (!isOpen) return null;

  const currentCar = FLEET_CARS.find((c) => c.id === carId) ?? FLEET_CARS[0];

  const computeDays = () => {
    if (!pickupDate || !dropoffDate) return 1;
    const start = new Date(pickupDate);
    const end = new Date(dropoffDate);
    const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  };

  const days = computeDays();
  const driverDailyPkr = withDriver ? 1500 : 0;
  const discountFactor =
    rentalMode === 'long-term' ? 0.85 : rentalMode === 'corporate' ? 0.8 : 1;
  const estimatedTotalPkr = Math.round(
    (currentCar.pricePerDayPkr + driverDailyPkr) * days * discountFactor
  );

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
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
    setFormError(null);
    const refCode = `CRPK-${Math.floor(100000 + Math.random() * 900000)}`;
    setConfirmedRef(refCode);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#061A3A]/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-[#061A3A] px-6 py-4 flex items-center justify-between text-white">
          <div>
            <h2 id="booking-modal-title" className="font-display text-lg font-extrabold">
              {confirmedRef ? 'Reservation Confirmed' : 'Complete Your Car Booking'}
            </h2>
            <p className="text-xs text-white/75">
              CarRent PK · Instant Confirmation &amp; 24/7 Dispatch Support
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

        {/* Body */}
        <div className="p-6 overflow-y-auto">
          {confirmedRef ? (
            <div className="text-center py-4">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-display text-2xl font-extrabold text-[#061A3A] mb-1">
                Thank You, {fullName}!
              </h3>
              <p className="text-sm text-[#0B2347]/80 mb-5">
                Your booking request has been received. Our Lahore dispatch desk will call{' '}
                <span className="font-semibold text-[#061A3A]">{phone}</span> within 15 minutes.
              </p>

              <div className="bg-[#F3F6FA] border border-slate-200 rounded-xl p-4 text-left space-y-2 text-sm mb-6">
                <div className="flex justify-between">
                  <span className="text-[#0B2347]/70">Reference ID</span>
                  <span className="font-bold text-[#061A3A] tabular-nums">{confirmedRef}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#0B2347]/70">Vehicle</span>
                  <span className="font-bold text-[#061A3A]">{currentCar.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#0B2347]/70">Pickup</span>
                  <span className="font-medium text-[#061A3A]">
                    {pickupLocation} ({pickupDate})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#0B2347]/70">Drop-off</span>
                  <span className="font-medium text-[#061A3A]">
                    {dropoffLocation} ({dropoffDate})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#0B2347]/70">Driver Option</span>
                  <span className="font-medium text-[#061A3A]">
                    {withDriver ? 'With Professional Chauffeur' : 'Self-Drive'}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-200">
                  <span className="font-bold text-[#061A3A]">
                    Estimated Total ({days} {days === 1 ? 'day' : 'days'})
                  </span>
                  <span className="font-display font-extrabold text-[#061A3A] tabular-nums">
                    {formatCurrency(estimatedTotalPkr, currency)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm px-8 py-3 rounded-lg cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleConfirm} className="space-y-4">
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
                      {FLEET_CARS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} — {formatCurrency(c.pricePerDayPkr, currency)}/day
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
                    <option value="rent">Standard Daily Rental</option>
                    <option value="long-term">Long Term Rental (15% Off)</option>
                    <option value="corporate">Corporate Rental (20% Off)</option>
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
                      {LOCATIONS.map((l) => (
                        <option key={l.id} value={l.label}>
                          {l.label}
                        </option>
                      ))}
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
                      {LOCATIONS.map((l) => (
                        <option key={l.id} value={l.label}>
                          {l.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Dates & Driver */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2347]/75 mb-1">
                    Pickup Date
                  </label>
                  <div className="relative flex items-center bg-[#F3F6FA] border border-slate-200 rounded-lg">
                    <Calendar className="w-4 h-4 text-[#E0A800] ml-3 shrink-0" />
                    <input
                      type="date"
                      value={pickupDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                      className="w-full bg-transparent py-2.5 px-2 text-sm font-medium text-[#07152E] focus:outline-none tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2347]/75 mb-1">
                    Drop-off Date
                  </label>
                  <div className="relative flex items-center bg-[#F3F6FA] border border-slate-200 rounded-lg">
                    <Calendar className="w-4 h-4 text-[#E0A800] ml-3 shrink-0" />
                    <input
                      type="date"
                      min={pickupDate}
                      value={dropoffDate}
                      onChange={(e) => setDropoffDate(e.target.value)}
                      className="w-full bg-transparent py-2.5 px-2 text-sm font-medium text-[#07152E] focus:outline-none tabular-nums"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2.5 bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2.5 cursor-pointer select-none">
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

              {/* Customer Contact */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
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

              {/* Summary & Submit */}
              <div className="bg-[#061A3A] text-white rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-white/75">
                    Estimated Total ({days} {days === 1 ? 'day' : 'days'}
                    {withDriver ? ' + Chauffeur' : ''})
                  </p>
                  <p className="font-display text-2xl font-extrabold text-[#FFC400] tabular-nums">
                    {formatCurrency(estimatedTotalPkr, currency)}
                  </p>
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm px-6 py-3 rounded-lg cursor-pointer"
                >
                  <span>Confirm Booking</span>
                  <ArrowRight className="w-4 h-4" />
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
  const [plan, setPlan] = useState('Weekly Rental (15% Off)');
  const [category, setCategory] = useState('Sedan (Corolla / Civic)');
  const [city, setCity] = useState('Lahore');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setSubmitted(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || phone.replace(/\D/g, '').length < 10) {
      setError('Please provide your name and a valid phone number.');
      return;
    }
    setError(null);
    setSubmitted(true);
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
                Quote Request Received!
              </h3>
              <p className="text-sm text-[#0B2347]/80 mb-5">
                Our corporate &amp; long-term desk will send a tailored {plan} quote for{' '}
                <span className="font-semibold text-[#061A3A]">{category}</span> in {city} to{' '}
                <span className="font-semibold text-[#061A3A]">{phone}</span>.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm px-6 py-2.5 rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2347]/75 mb-1">
                    Discount Plan
                  </label>
                  <select
                    value={plan}
                    onChange={(e) => setPlan(e.target.value)}
                    className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2.5 text-sm font-medium text-[#07152E] focus:outline-none"
                  >
                    <option>Weekly Rental (15% Off)</option>
                    <option>Monthly Rental (25% Off)</option>
                    <option>Northern Tour Package</option>
                    <option>Corporate Fleet Contract</option>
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2347]/75 mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    placeholder="Full name or company"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-[#07152E] focus:outline-none"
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
                    className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-[#07152E] focus:outline-none tabular-nums"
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
                className="w-full inline-flex items-center justify-center gap-2 bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm py-3 rounded-lg cursor-pointer"
              >
                <span>Submit Quote Request</span>
                <ArrowRight className="w-4 h-4" />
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
            className="w-full h-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#061A3A] via-[#061A3A]/30 to-transparent flex flex-col justify-end p-6">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#FFC400] mb-1">
              Chapter 0{activeSlide + 1} / 02
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-extrabold mb-1">
              {current.title}
            </h3>
            <p className="text-xs sm:text-sm text-white/85 max-w-lg">{current.desc}</p>
          </div>
        </div>

        <div className="p-4 bg-[#0B2347] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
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
                0{idx + 1}. {idx === 0 ? 'City & Airport' : 'Northern Routes'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onBookNow();
            }}
            className="inline-flex items-center gap-1.5 bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-xs sm:text-sm px-4 py-2 rounded-lg cursor-pointer"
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
  onClose: () => void;
  onBookNow: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({
  infoKey,
  onClose,
  onBookNow,
}) => {
  if (!infoKey) return null;
  const content = INFO_CONTENT[infoKey];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#061A3A]/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
    >
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden">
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

        <div className="p-6 space-y-4">
          {content.items.map((item) => (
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
              className="inline-flex items-center gap-2 bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-xs sm:text-sm px-5 py-2.5 rounded-lg cursor-pointer"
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
