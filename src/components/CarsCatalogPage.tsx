import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CarFront,
  CircleArrowDown,
  Fuel,
  Heart,
  MapPin,
  Search,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { CATEGORY_LIST, formatCurrency } from '../data/rentalData';
import {
  CarCategoryId,
  CarDocument,
  CurrencyCode,
  LocationDocument,
} from '../types/rental';

interface CarsCatalogPageProps {
  cars: CarDocument[];
  locations: LocationDocument[];
  loading: boolean;
  currency: CurrencyCode;
  favorites: string[];
  initialCategory?: CarCategoryId | 'All';
  initialCity?: string;
  onToggleFavorite: (carId: string) => void;
  onSelectCarDetails: (car: CarDocument) => void;
  onBookCar: (car: CarDocument) => void;
  onBackHome: () => void;
}

const CatalogCarImage: React.FC<{ car: CarDocument }> = ({ car }) => {
  const [imgError, setImgError] = useState(false);
  const src = car.images?.[0];

  if (!src || imgError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#F3F6FA] text-[#061A3A]/50">
        <CarFront className="w-12 h-12 mb-1.5 text-[#061A3A]/35" />
        <span className="text-xs font-semibold">{car.name}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={car.name}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`w-full h-full object-cover ${
        car.category === 'With Driver' ? 'object-[center_18%]' : 'object-center'
      } group-hover:scale-[1.06] transition-transform duration-300 ease-out`}
    />
  );
};

export const CarsCatalogPage: React.FC<CarsCatalogPageProps> = ({
  cars,
  locations,
  loading,
  currency,
  favorites,
  initialCategory = 'All',
  initialCity = 'All',
  onToggleFavorite,
  onSelectCarDetails,
  onBookCar,
  onBackHome,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<CarCategoryId | 'All'>(initialCategory);
  const [city, setCity] = useState<string>(initialCity);
  const [transmission, setTransmission] = useState<'All' | 'Automatic' | 'Manual'>('All');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  const cities = useMemo(() => {
    const set = new Set<string>();
    locations.filter((l) => l.active).forEach((l) => set.add(l.city));
    return Array.from(set).sort();
  }, [locations]);

  const filteredCars = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = cars.filter((car) => {
      if (onlyAvailable && !car.available) return false;
      if (
        category !== 'All' &&
        car.category !== category &&
        !car.secondaryCategories?.includes(category)
      ) {
        return false;
      }
      if (city !== 'All' && !car.locations?.includes(city)) return false;
      if (transmission !== 'All' && car.transmission !== transmission) return false;
      if (
        q &&
        !`${car.name} ${car.brand} ${car.model} ${car.category}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.dailyPricePkr - b.dailyPricePkr);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.dailyPricePkr - a.dailyPricePkr);
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [cars, searchQuery, category, city, transmission, onlyAvailable, sortBy]);

  return (
    <div className="bg-[#F3F6FA] min-h-[75vh] pb-12">
      {/* Page Banner */}
      <div className="bg-[#061A3A] text-white py-8 sm:py-10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FFC400] hover:text-white mb-3 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 animate-crpk-fade-up">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
                Explore Our Pakistan Rental Fleet
              </h1>
              <p className="text-sm text-white/80 mt-1">
                Verified vehicles with flexible daily, weekly, and monthly rates across major cities.
              </p>
            </div>
            <p className="text-xs font-bold text-[#FFC400] tabular-nums">
              {filteredCars.length} {filteredCars.length === 1 ? 'Vehicle' : 'Vehicles'} Listed
            </p>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 -mt-5">
        <div className="bg-white rounded-2xl shadow-[0_12px_30px_rgba(6,26,58,0.08)] border border-slate-200/80 p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {/* Search */}
            <div className="relative flex items-center bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2">
              <Search className="w-4 h-4 text-[#E0A800] mr-2 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search model or brand..."
                className="w-full bg-transparent text-sm text-[#07152E] focus:outline-none"
              />
            </div>

            {/* City */}
            <div className="relative flex items-center bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2">
              <MapPin className="w-4 h-4 text-[#E0A800] mr-2 shrink-0" />
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-transparent text-sm font-medium text-[#07152E] focus:outline-none cursor-pointer"
              >
                <option value="All">All Cities</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Transmission */}
            <div className="relative flex items-center bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2">
              <SlidersHorizontal className="w-4 h-4 text-[#E0A800] mr-2 shrink-0" />
              <select
                value={transmission}
                onChange={(e) =>
                  setTransmission(e.target.value as 'All' | 'Automatic' | 'Manual')
                }
                className="w-full bg-transparent text-sm font-medium text-[#07152E] focus:outline-none cursor-pointer"
              >
                <option value="All">Any Transmission</option>
                <option value="Automatic">Automatic</option>
                <option value="Manual">Manual</option>
              </select>
            </div>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')
              }
              className="bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2 text-sm font-medium text-[#07152E] focus:outline-none cursor-pointer"
            >
              <option value="featured">Sort: Featured First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>

            {/* Available Only Toggle */}
            <label className="flex items-center gap-2 bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2 text-sm font-semibold text-[#061A3A] cursor-pointer">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="w-4 h-4 accent-[#061A3A]"
              />
              <span>Available Only</span>
            </label>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setCategory('All')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                category === 'All'
                  ? 'bg-[#061A3A] text-[#FFC400]'
                  : 'bg-[#F3F6FA] text-[#07152E] hover:bg-slate-200'
              }`}
            >
              All Categories
            </button>
            {CATEGORY_LIST.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  category === cat
                    ? 'bg-[#FFC400] text-[#07152E]'
                    : 'bg-[#F3F6FA] text-[#07152E] hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-xl p-4 h-72 animate-pulse" />
            ))}
          </div>
        ) : filteredCars.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
            <CarFront className="w-10 h-10 text-[#061A3A]/35 mx-auto mb-3" />
            <h2 className="font-display text-lg font-extrabold text-[#061A3A] mb-1">
              No vehicles match your filters
            </h2>
            <p className="text-sm text-[#0B2347]/75 mb-4">
              Try clearing your search query or switching to All Cities.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCategory('All');
                setCity('All');
                setTransmission('All');
                setOnlyAvailable(false);
              }}
              className="bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm px-5 py-2.5 rounded-full cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredCars.map((car) => {
              const isFav = favorites.includes(car.id);
              return (
                <article
                  key={car.id}
                  className="group bg-white border border-slate-200/85 hover:border-[#FFC400]/80 rounded-2xl shadow-[0_6px_22px_rgba(6,26,58,0.06)] hover:shadow-[0_18px_36px_rgba(6,26,58,0.12)] hover:-translate-y-1.5 transition-all duration-200 overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-[16/10] bg-[#F3F6FA] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => onSelectCarDetails(car)}
                      className="w-full h-full block cursor-pointer focus:outline-none"
                      aria-label={`View details for ${car.name}`}
                    >
                      <CatalogCarImage car={car} />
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
                      aria-label={`Favorite ${car.name}`}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 hover:bg-white shadow-sm flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isFav ? 'fill-red-500 text-red-500' : 'text-[#061A3A]'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="p-4 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <button
                        type="button"
                        onClick={() => onSelectCarDetails(car)}
                        className="text-left font-display text-[17px] font-extrabold text-[#061A3A] hover:text-[#D99B00] transition-colors cursor-pointer"
                      >
                        {car.name}
                      </button>
                      <span className="text-[11px] font-bold text-[#0B2347]/70 shrink-0">
                        {car.category}
                      </span>
                    </div>
                    <p className="text-xs text-[#0B2347]/70 mb-2.5">{car.model}</p>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#0B2347]/80 mb-4">
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-[#061A3A]" />
                        {car.seats} Seats
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <CircleArrowDown className="w-3.5 h-3.5 text-[#061A3A]" />
                        {car.transmission}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Fuel className="w-3.5 h-3.5 text-[#061A3A]" />
                        {car.fuelType}
                      </span>
                    </div>

                    <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="tabular-nums">
                        <span className="text-[11px] text-[#0B2347]/70">From </span>
                        <span className="font-display text-sm font-extrabold text-[#D99B00]">
                          {formatCurrency(car.dailyPricePkr, currency)}
                        </span>
                        <span className="text-[11px] text-[#0B2347]/70"> / day</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectCarDetails(car)}
                          className="text-xs font-bold text-[#061A3A] hover:text-[#D99B00] px-2.5 py-2 cursor-pointer transition-colors"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          disabled={!car.available}
                          onClick={() => onBookCar(car)}
                          className="group/btn inline-flex items-center gap-1 bg-[#FFC400] hover:bg-[#EFB400] disabled:bg-slate-200 disabled:text-slate-500 text-[#07152E] font-bold text-xs py-2 px-3.5 rounded-full shadow-xs group-hover:shadow-[0_6px_16px_rgba(255,196,0,0.38)] group-hover:scale-[1.03] transition-all duration-200 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <span>{car.available ? 'Book' : 'Booked'}</span>
                          {car.available && (
                            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
