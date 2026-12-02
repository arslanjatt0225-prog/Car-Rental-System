import React, { useState } from 'react';
import {
  ArrowRight,
  Heart,
  Users,
  CircleArrowDown,
  CarFront,
  X,
} from 'lucide-react';
import { formatCurrency } from '../data/rentalData';
import { CarCategoryId, CarDocument, CurrencyCode } from '../types/rental';

interface FeaturedCarsSectionProps {
  cars: CarDocument[];
  loading: boolean;
  currency: CurrencyCode;
  favorites: string[];
  onToggleFavorite: (carId: string) => void;
  onBookCar: (car: CarDocument) => void;
  onViewCarDetails: (car: CarDocument) => void;
  onViewAllCarsPage: () => void;
  activeCategoryFilter: CarCategoryId | 'All';
  activeSearchSummary: string | null;
  onClearFilters: () => void;
}

const CarCardImage: React.FC<{ car: CarDocument }> = ({ car }) => {
  const [imgError, setImgError] = useState(false);
  const primaryImage = car.images?.[0];

  if (!primaryImage || imgError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#F3F6FA] text-[#061A3A]/50">
        <CarFront className="w-12 h-12 mb-1.5 text-[#061A3A]/35" />
        <span className="text-xs font-semibold">{car.name}</span>
      </div>
    );
  }

  return (
    <img
      src={primaryImage}
      alt={car.name}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
    />
  );
};

export const FeaturedCarsSection: React.FC<FeaturedCarsSectionProps> = ({
  cars,
  loading,
  currency,
  favorites,
  onToggleFavorite,
  onBookCar,
  onViewCarDetails,
  onViewAllCarsPage,
  activeCategoryFilter,
  activeSearchSummary,
  onClearFilters,
}) => {
  const hasFilter = activeCategoryFilter !== 'All' || Boolean(activeSearchSummary);

  return (
    <section
      id="cars"
      className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8"
    >
      {/* Centered Heading with Yellow Lines + Right View All Cars Pill Button */}
      <div className="relative flex flex-col md:flex-row items-center justify-between gap-3 mb-6">
        <div className="hidden md:block md:flex-1" aria-hidden="true" />

        <div className="flex items-center justify-center gap-4 sm:gap-5">
          <span className="h-[2.5px] w-10 sm:w-20 bg-[#FFC400] rounded-full" aria-hidden="true" />
          <h2 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#061A3A] tracking-tight text-center">
            Featured Cars for Rent
          </h2>
          <span className="h-[2.5px] w-10 sm:w-20 bg-[#FFC400] rounded-full" aria-hidden="true" />
        </div>

        <div className="md:flex-1 flex justify-end">
          <button
            type="button"
            onClick={onViewAllCarsPage}
            className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-[#07152E] hover:bg-[#FFC400]/15 border border-[#FFC400] bg-white px-4 py-1.5 rounded-full transition-colors whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC400]"
          >
            <span>View All Cars</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#E0A800]" strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* Active Filter Bar */}
      {hasFilter && (
        <div className="mb-4 flex flex-wrap items-center justify-center gap-2 text-xs text-[#0B2347]/80">
          <span>
            Showing {cars.length} {cars.length === 1 ? 'vehicle' : 'vehicles'}
            {activeCategoryFilter !== 'All' ? ` · Category: ${activeCategoryFilter}` : ''}
            {activeSearchSummary ? ` · ${activeSearchSummary}` : ''}
          </span>
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-1 text-[#061A3A] font-bold underline decoration-[#FFC400] decoration-2 underline-offset-2 hover:text-[#E0A800] cursor-pointer"
          >
            <X className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      )}

      {/* Loading Skeletons */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden animate-pulse"
            >
              <div className="aspect-[16/10] bg-slate-200" />
              <div className="p-4 space-y-3">
                <div className="h-5 w-2/3 bg-slate-200 rounded" />
                <div className="h-3 w-1/2 bg-slate-200 rounded" />
                <div className="h-8 w-full bg-slate-200 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ) : cars.length === 0 ? (
        <div className="bg-[#F3F6FA] border border-slate-200 rounded-xl p-10 text-center">
          <CarFront className="w-10 h-10 text-[#061A3A]/40 mx-auto mb-3" />
          <h3 className="font-display text-lg font-bold text-[#061A3A] mb-1">
            No matching cars found for this selection
          </h3>
          <p className="text-sm text-[#0B2347]/75 mb-4">
            Try resetting your filters or selecting another city or vehicle category.
          </p>
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-2 bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm px-5 py-2.5 rounded-full cursor-pointer"
          >
            <span>Show All Featured Cars</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {cars.map((car) => {
            const isFav = favorites.includes(car.id);
            return (
              <article
                key={car.id}
                className="group bg-white border border-slate-200/85 rounded-xl shadow-[0_6px_20px_rgba(6,26,58,0.06)] hover:shadow-[0_12px_28px_rgba(6,26,58,0.11)] transition-all duration-200 overflow-hidden flex flex-col"
              >
                {/* Top Car Image & Favorite Heart */}
                <div className="relative w-full aspect-[16/10] bg-[#F3F6FA] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => onViewCarDetails(car)}
                    className="w-full h-full block cursor-pointer focus:outline-none"
                    aria-label={`View details for ${car.name}`}
                  >
                    <CarCardImage car={car} />
                  </button>

                  {!car.available && (
                    <span className="absolute top-2.5 left-2.5 bg-[#061A3A]/90 text-white text-[10px] font-bold px-2.5 py-1 rounded">
                      Unavailable
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(car.id)}
                    aria-label={
                      isFav
                        ? `Remove ${car.name} from favorites`
                        : `Save ${car.name} to favorites`
                    }
                    aria-pressed={isFav}
                    className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 hover:bg-white shadow-xs flex items-center justify-center transition-transform active:scale-95 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC400]"
                  >
                    <Heart
                      className={`w-4 h-4 transition-colors ${
                        isFav
                          ? 'fill-red-500 text-red-500'
                          : 'text-[#061A3A] hover:text-red-500'
                      }`}
                    />
                  </button>
                </div>

                {/* Card Details */}
                <div className="p-4 flex-1 flex flex-col">
                  <button
                    type="button"
                    onClick={() => onViewCarDetails(car)}
                    className="text-left font-display text-[17px] font-extrabold text-[#061A3A] hover:text-[#E0A800] transition-colors mb-1.5 cursor-pointer"
                  >
                    {car.name}
                  </button>

                  {/* Specs Row */}
                  <div className="flex items-center gap-3.5 text-xs font-medium text-[#0B2347]/80 mb-3.5">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#061A3A]" />
                      <span>{car.seats} Seats</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <CircleArrowDown className="w-3.5 h-3.5 text-[#061A3A]" />
                      <span>{car.transmission}</span>
                    </span>
                  </div>

                  {/* Side-by-Side Price & Pill Book Now Button */}
                  <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="tabular-nums leading-tight">
                      <span className="text-[11px] font-medium text-[#0B2347]/70">From </span>
                      <span className="font-display text-sm sm:text-[15px] font-extrabold text-[#D99B00]">
                        {formatCurrency(car.dailyPricePkr, currency)}
                      </span>
                      <span className="text-[11px] font-medium text-[#0B2347]/70"> / day</span>
                    </div>

                    <button
                      type="button"
                      disabled={!car.available}
                      onClick={() => onBookCar(car)}
                      className="inline-flex items-center gap-1 bg-[#FFC400] hover:bg-[#EFB400] disabled:bg-slate-200 disabled:text-slate-500 text-[#07152E] font-bold text-xs py-2 px-3.5 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#061A3A]"
                    >
                      <span>{car.available ? 'Book Now' : 'Booked'}</span>
                      {car.available && <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.4} />}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
