import React, { useState } from 'react';
import {
  MapPin,
  Calendar,
  Car,
  ArrowLeftRight,
  ArrowRight,
  AlertCircle,
  Briefcase,
  CalendarRange,
} from 'lucide-react';
import { formatLocationLabel } from '../data/rentalData';
import { CarCategoryId, LocationDocument, RentalMode } from '../types/rental';

export interface SearchCriteria {
  mode: RentalMode;
  pickupLocation: string;
  dropoffLocation: string;
  pickupDate: string;
  dropoffDate: string;
  carType: CarCategoryId | 'All';
}

interface BookingSearchFormProps {
  locations: LocationDocument[];
  criteria: SearchCriteria;
  onChangeCriteria: (updated: SearchCriteria) => void;
  onSearchSubmit: (criteria: SearchCriteria) => void;
  pickupInputRef?: React.RefObject<HTMLSelectElement | null>;
}

const TABS: Array<{
  id: RentalMode;
  label: string;
  Icon: React.FC<{ className?: string }>;
}> = [
  { id: 'rent', label: 'Rent a Car', Icon: Car },
  { id: 'long-term', label: 'Long Term Rental', Icon: CalendarRange },
  { id: 'corporate', label: 'Corporate Rental', Icon: Briefcase },
];

export const BookingSearchForm: React.FC<BookingSearchFormProps> = ({
  locations,
  criteria,
  onChangeCriteria,
  onSearchSubmit,
  pickupInputRef,
}) => {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const activeLocations = locations.filter((l) => l.active);

  const handleSwapLocations = () => {
    setErrorMsg(null);
    onChangeCriteria({
      ...criteria,
      pickupLocation: criteria.dropoffLocation,
      dropoffLocation: criteria.pickupLocation,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!criteria.pickupLocation) {
      setErrorMsg('Please select a pickup location.');
      return;
    }
    if (!criteria.dropoffLocation) {
      setErrorMsg('Please select a drop-off location.');
      return;
    }
    if (!criteria.pickupDate || !criteria.dropoffDate) {
      setErrorMsg('Please select both pickup and drop-off dates.');
      return;
    }
    if (criteria.dropoffDate < criteria.pickupDate) {
      setErrorMsg('Drop-off date cannot be earlier than pickup date.');
      return;
    }
    setErrorMsg(null);
    onSearchSubmit(criteria);
  };

  return (
    <section
      id="booking-search"
      aria-label="Car rental search"
      className="relative z-20 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 -mt-14 sm:-mt-16"
    >
      {/* Top Folder Tabs Container */}
      <div className="inline-flex flex-wrap items-stretch bg-white/95 backdrop-blur-xs rounded-t-xl shadow-sm border border-b-0 border-slate-200/80 p-1.5 gap-1">
        {TABS.map((tab, idx) => {
          const isActive = criteria.mode === tab.id;
          const { Icon } = tab;
          return (
            <React.Fragment key={tab.id}>
              {idx > 0 && !isActive && criteria.mode !== TABS[idx - 1].id && (
                <span className="hidden sm:block w-px my-1.5 bg-slate-200" aria-hidden="true" />
              )}
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  onChangeCriteria({ ...criteria, mode: tab.id });
                }}
                className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2 text-xs sm:text-[13px] font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#061A3A] ${
                  isActive
                    ? 'bg-[#FFC400] text-[#07152E] shadow-xs'
                    : 'bg-transparent text-[#07152E] hover:bg-[#F3F6FA]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            </React.Fragment>
          );
        })}
      </div>

      {/* Main Horizontal Form Box */}
      <div className="bg-white rounded-xl rounded-tl-none shadow-[0_16px_42px_rgba(6,26,58,0.12)] border border-slate-200/80 p-3.5 sm:p-4 animate-crpk-fade-up-delay">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.25fr_auto_1.25fr_0.95fr_0.95fr_0.9fr_auto] gap-2.5 items-center">
            {/* Pickup Location */}
            <div className="flex items-center gap-2.5 bg-[#F8FAFC] hover:bg-white border border-slate-200/90 hover:border-slate-300 focus-within:bg-white focus-within:border-[#FFC400] focus-within:ring-2 focus-within:ring-[#FFC400]/20 rounded-lg px-3 py-2 transition-all duration-150">
              <MapPin className="w-4 h-4 text-[#E0A800] shrink-0" />
              <div className="flex-1 min-w-0">
                <label
                  htmlFor="pickup-location"
                  className="block text-[11px] font-extrabold text-[#07152E] leading-tight"
                >
                  Pickup Location
                </label>
                <select
                  ref={pickupInputRef}
                  id="pickup-location"
                  value={criteria.pickupLocation}
                  onChange={(e) => {
                    setErrorMsg(null);
                    onChangeCriteria({ ...criteria, pickupLocation: e.target.value });
                  }}
                  className="w-full bg-transparent text-[#0B2347]/80 text-xs font-medium pt-0.5 focus:outline-none cursor-pointer truncate"
                >
                  <option value="">Select City or Location</option>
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

            {/* Swap Button */}
            <div className="hidden lg:flex items-center justify-center -mx-1 z-10">
              <button
                type="button"
                onClick={handleSwapLocations}
                title="Swap pickup and drop-off locations"
                aria-label="Swap pickup and drop-off locations"
                className="w-8 h-8 rounded-full bg-white hover:bg-[#FFC400] text-[#061A3A] border border-slate-200 shadow-xs hover:shadow-sm flex items-center justify-center transition-all duration-200 hover:rotate-180 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#061A3A]"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Mobile/Tablet Swap Helper */}
            <div className="flex lg:hidden justify-end -my-1">
              <button
                type="button"
                onClick={handleSwapLocations}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B2347] hover:text-[#E0A800] py-1 px-2 rounded cursor-pointer transition-colors"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>Swap Locations</span>
              </button>
            </div>

            {/* Drop-off Location */}
            <div className="flex items-center gap-2.5 bg-[#F8FAFC] hover:bg-white border border-slate-200/90 hover:border-slate-300 focus-within:bg-white focus-within:border-[#FFC400] focus-within:ring-2 focus-within:ring-[#FFC400]/20 rounded-lg px-3 py-2 transition-all duration-150">
              <MapPin className="w-4 h-4 text-[#E0A800] shrink-0" />
              <div className="flex-1 min-w-0">
                <label
                  htmlFor="dropoff-location"
                  className="block text-[11px] font-extrabold text-[#07152E] leading-tight"
                >
                  Drop-off Location
                </label>
                <select
                  id="dropoff-location"
                  value={criteria.dropoffLocation}
                  onChange={(e) => {
                    setErrorMsg(null);
                    onChangeCriteria({ ...criteria, dropoffLocation: e.target.value });
                  }}
                  className="w-full bg-transparent text-[#0B2347]/80 text-xs font-medium pt-0.5 focus:outline-none cursor-pointer truncate"
                >
                  <option value="">Same as Pickup</option>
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

            {/* Pickup Date */}
            <div className="flex items-center gap-2.5 bg-[#F8FAFC] hover:bg-white border border-slate-200/90 hover:border-slate-300 focus-within:bg-white focus-within:border-[#FFC400] focus-within:ring-2 focus-within:ring-[#FFC400]/20 rounded-lg px-3 py-2 transition-all duration-150">
              <Calendar className="w-4 h-4 text-[#E0A800] shrink-0" />
              <div className="flex-1 min-w-0">
                <label
                  htmlFor="pickup-date"
                  className="block text-[11px] font-extrabold text-[#07152E] leading-tight"
                >
                  Pickup Date
                </label>
                <input
                  id="pickup-date"
                  type="date"
                  value={criteria.pickupDate}
                  onChange={(e) => {
                    setErrorMsg(null);
                    onChangeCriteria({ ...criteria, pickupDate: e.target.value });
                  }}
                  className="w-full bg-transparent text-[#0B2347]/85 text-xs font-medium pt-0.5 focus:outline-none tabular-nums cursor-pointer"
                />
              </div>
            </div>

            {/* Drop-off Date */}
            <div className="flex items-center gap-2.5 bg-[#F8FAFC] hover:bg-white border border-slate-200/90 hover:border-slate-300 focus-within:bg-white focus-within:border-[#FFC400] focus-within:ring-2 focus-within:ring-[#FFC400]/20 rounded-lg px-3 py-2 transition-all duration-150">
              <Calendar className="w-4 h-4 text-[#E0A800] shrink-0" />
              <div className="flex-1 min-w-0">
                <label
                  htmlFor="dropoff-date"
                  className="block text-[11px] font-extrabold text-[#07152E] leading-tight"
                >
                  Drop-off Date
                </label>
                <input
                  id="dropoff-date"
                  type="date"
                  min={criteria.pickupDate || undefined}
                  value={criteria.dropoffDate}
                  onChange={(e) => {
                    setErrorMsg(null);
                    onChangeCriteria({ ...criteria, dropoffDate: e.target.value });
                  }}
                  className="w-full bg-transparent text-[#0B2347]/85 text-xs font-medium pt-0.5 focus:outline-none tabular-nums cursor-pointer"
                />
              </div>
            </div>

            {/* Car Type */}
            <div className="flex items-center gap-2.5 bg-[#F8FAFC] hover:bg-white border border-slate-200/90 hover:border-slate-300 focus-within:bg-white focus-within:border-[#FFC400] focus-within:ring-2 focus-within:ring-[#FFC400]/20 rounded-lg px-3 py-2 transition-all duration-150">
              <Car className="w-4 h-4 text-[#E0A800] shrink-0" />
              <div className="flex-1 min-w-0">
                <label
                  htmlFor="car-type"
                  className="block text-[11px] font-extrabold text-[#07152E] leading-tight"
                >
                  Car Type
                </label>
                <select
                  id="car-type"
                  value={criteria.carType}
                  onChange={(e) => {
                    setErrorMsg(null);
                    onChangeCriteria({
                      ...criteria,
                      carType: e.target.value as CarCategoryId | 'All',
                    });
                  }}
                  className="w-full bg-transparent text-[#0B2347]/85 text-xs font-medium pt-0.5 focus:outline-none cursor-pointer"
                >
                  <option value="All">All Cars</option>
                  <option value="Economy">Economy</option>
                  <option value="Sedan">Sedan</option>
                  <option value="SUV">SUV</option>
                  <option value="Luxury">Luxury</option>
                  <option value="Family">Family</option>
                  <option value="With Driver">With Driver</option>
                </select>
              </div>
            </div>

            {/* Search Cars Pill Button */}
            <button
              type="submit"
              className="group w-full lg:w-auto inline-flex items-center justify-center gap-2 bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm px-6 py-3 rounded-full shadow-[0_4px_14px_rgba(255,196,0,0.3)] hover:shadow-[0_8px_20px_rgba(255,196,0,0.45)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#061A3A] md:col-span-2 lg:col-span-1"
            >
              <span>Search Cars</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2.4} />
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mt-3 flex items-center gap-2 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </form>
      </div>
    </section>
  );
};
