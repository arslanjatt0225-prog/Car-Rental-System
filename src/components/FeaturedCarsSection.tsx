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
      className={`w-full h-full object-cover ${
        car.category === 'With Driver' ? 'object-[center_18%]' : 'object-center'
      } group-hover:scale-[1.06] transition-transform duration-300 ease-out`}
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
      className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9"
    >
      {/* Centered Heading with Yellow Lines + Right View All Cars Pill Button */}
      <div className="relative flex flex-col md:flex-row items-center justify-between gap-3 mb-7">
        <div className="hidden md:block md:flex-1" aria-hidden="true" />

        <div className="flex items-center justify-center gap-4 sm:gap-5">
          <span className="h-[2.5px] w-10 sm:w-20 bg-[#FFC400] rounded-full" aria-hidden="true" />
          <h2 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#061A3A] tracking-tight text-center text-balance">
            Featured Cars for Rent
          </h2>
          <span className="h-[2.5px] w-10 sm:w-20 bg-[#FFC400] rounded-full" aria-hidden="true" />
        </div>

        <div className="md:flex-1 flex justify-end">
          <button
            type="button"
            onClick={onViewAllCarsPage}
            className="group inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-[#07152E] hover:bg-[#FFC400] border border-[#FFC400] bg-white px-4 py-1.5 rounded-full shadow-xs hover:shadow-sm hover:-translate-y-0.5 transition-all duration-200 whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC400]"
          >
            <span>View All Cars</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#D99B00] group-hover:text-[#07152E] transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* Active Filter Bar */}
      {hasFilter && (
        <div className="mb-5 flex flex-wrap items-center justify-center gap-2 text-xs text-[#0B2347]/80">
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
              className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden animate-pulse shadow-xs"
            >
              <div className="aspect-[16/10] bg-slate-200/80" />
              <div className="p-4 space-y-3">
                <div className="h-5 w-2/3 bg-slate-200/80 rounded" />
                <div className="h-3 w-1/2 bg-slate-200/80 rounded" />
                <div className="h-9 w-full bg-slate-200/80 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ) : cars.length === 0 ? (
        <div className="bg-[#F3F6FA] border border-slate-200 rounded-2xl p-10 text-center">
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
            className="inline-flex items-center gap-2 bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm px-5 py-2.5 rounded-full cursor-pointer transition-colors"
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
                className="group bg-white border border-slate-200/85 hover:border-[#FFC400]/80 rounded-2xl shadow-[0_6px_22px_rgba(6,26,58,0.06)] hover:shadow-[0_18px_36px_rgba(6,26,58,0.12)] hover:-translate-y-1.5 transition-all duration-200 overflow-hidden flex flex-col"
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
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#061A3A]/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                    aria-hidden="true"
                  />

                  {!car.available && (
                    <span className="absolute top-3 left-3 bg-[#061A3A]/90 text-white text-[10px] font-bold px-2.5 py-1 rounded-md">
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
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 hover:bg-white shadow-sm flex items-center justify-center transition-all duration-150 hover:scale-105 active:scale-95 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC400]"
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
                    className="text-left font-display text-[17px] font-extrabold text-[#061A3A] group-hover:text-[#0B2347] hover:text-[#D99B00] transition-colors mb-1.5 cursor-pointer"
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
                      className="group/btn inline-flex items-center gap-1 bg-[#FFC400] hover:bg-[#EFB400] disabled:bg-slate-200 disabled:text-slate-500 text-[#07152E] font-bold text-xs py-2 px-3.5 rounded-full shadow-xs group-hover:shadow-[0_6px_16px_rgba(255,196,0,0.38)] group-hover:scale-[1.03] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#061A3A]"
                    >
                      <span>{car.available ? 'Book Now' : 'Booked'}</span>
                      {car.available && (
                        <ArrowRight
                          className="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5"
                          strokeWidth={2.4}
                        />
                      )}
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
