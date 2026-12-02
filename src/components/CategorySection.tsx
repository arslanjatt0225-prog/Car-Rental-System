import React, { useState } from 'react';
import { CarFront } from 'lucide-react';
import {
  CAR_IMAGES,
  CarCategoryId,
} from '../data/rentalData';

interface CategorySectionProps {
  selectedCategory: CarCategoryId | 'All';
  onSelectCategory: (category: CarCategoryId | 'All') => void;
}

const LuxuryBlackSedanIllustration: React.FC = () => (
  <svg viewBox="0 0 260 150" className="w-full h-full object-contain p-1.5" aria-hidden="true">
    <defs>
      <linearGradient id="luxBlackBody" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#2B3445" />
        <stop offset="45%" stopColor="#121824" />
        <stop offset="100%" stopColor="#05080E" />
      </linearGradient>
      <linearGradient id="luxGlass" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#475569" />
        <stop offset="100%" stopColor="#0F172A" />
      </linearGradient>
      <radialGradient id="luxFloor" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#061A3A" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#061A3A" stopOpacity="0" />
      </radialGradient>
    </defs>
    <ellipse cx="130" cy="122" rx="108" ry="12" fill="url(#luxFloor)" />
    {/* Executive long-wheelbase sedan silhouette */}
    <path
      d="M20 105 C18 96 22 86 34 80 L70 50 C82 41 106 38 142 39 C174 40 198 52 216 70 L238 77 C246 80 248 92 244 105 L230 110 L26 110 Z"
      fill="url(#luxBlackBody)"
      stroke="#475569"
      strokeWidth="1.2"
    />
    {/* Cabin Windows */}
    <path
      d="M78 52 C88 45 108 43 136 44 L136 69 L56 69 Z"
      fill="url(#luxGlass)"
    />
    <path
      d="M142 44 C168 45 186 53 204 69 L142 69 Z"
      fill="url(#luxGlass)"
    />
    {/* Chrome Beltline & Grille */}
    <path
      d="M36 74 L214 75"
      stroke="#CBD5E1"
      strokeWidth="1.5"
      strokeLinecap="round"
      opacity="0.7"
    />
    <path d="M222 80 L242 84 L238 91 L219 88 Z" fill="#E2E8F0" opacity="0.95" />
    <path d="M22 83 L34 81 L34 90 L22 90 Z" fill="#DC2626" opacity="0.85" />
    {/* Alloy Wheels */}
    <g>
      <circle cx="72" cy="109" r="18" fill="#0B0F17" />
      <circle cx="72" cy="109" r="11.5" fill="#CBD5E1" />
      <circle cx="72" cy="109" r="5" fill="#334155" />
    </g>
    <g>
      <circle cx="194" cy="109" r="18" fill="#0B0F17" />
      <circle cx="194" cy="109" r="11.5" fill="#CBD5E1" />
      <circle cx="194" cy="109" r="5" fill="#334155" />
    </g>
  </svg>
);

const DriverWithCarIllustration: React.FC = () => (
  <svg viewBox="0 0 260 150" className="w-full h-full object-contain p-1" aria-hidden="true">
    <defs>
      <linearGradient id="drvSuit" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#0F172A" />
        <stop offset="100%" stopColor="#020617" />
      </linearGradient>
      <linearGradient id="drvCar" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#334155" />
        <stop offset="100%" stopColor="#0B1324" />
      </linearGradient>
    </defs>
    {/* Chauffeur Sedan on Left/Center */}
    <path
      d="M14 114 C14 98 26 86 52 82 L82 62 C98 54 128 53 158 58 L184 76 L210 82 L210 118 L18 118 Z"
      fill="url(#drvCar)"
      stroke="#64748B"
      strokeWidth="1.2"
    />
    <path d="M84 66 L124 62 L124 81 L66 81 Z" fill="#1E293B" />
    <circle cx="58" cy="118" r="15" fill="#0F172A" />
    <circle cx="58" cy="118" r="9" fill="#CBD5E1" />

    {/* Uniformed Chauffeur Standing Prominent on Right */}
    <circle cx="176" cy="40" r="17" fill="#E8C2A0" />
    {/* Chauffeur Peaked Cap */}
    <path d="M157 34 C159 19 193 19 195 34 Z" fill="#061A3A" />
    <path d="M153 34 Q176 40 199 34 L195 38 Q176 43 157 38 Z" fill="#0B2347" />
    <circle cx="176" cy="27" r="2.6" fill="#FFC400" />
    {/* Suit Torso */}
    <path
      d="M138 124 C140 86 154 68 176 68 C198 68 212 86 214 124 Z"
      fill="url(#drvSuit)"
    />
    {/* Crisp Shirt & Tie */}
    <path d="M167 68 L176 92 L185 68 Z" fill="#FFFFFF" />
    <path d="M174 70 L178 70 L179 96 L176 101 L173 96 Z" fill="#0B2347" />
    {/* Folded Arms / Steering Accent */}
    <path
      d="M146 106 Q176 114 206 106"
      fill="none"
      stroke="#334155"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
);

const CATEGORY_CARDS: Array<{
  id: CarCategoryId;
  label: string;
  image?: string;
  render?: 'luxury' | 'driver';
}> = [
  { id: 'Economy', label: 'Economy', image: CAR_IMAGES.corolla },
  { id: 'Sedan', label: 'Sedan', image: CAR_IMAGES.civic },
  { id: 'SUV', label: 'SUV', image: CAR_IMAGES.fortuner },
  { id: 'Luxury', label: 'Luxury', render: 'luxury' },
  { id: 'Family', label: 'Family', image: CAR_IMAGES.brv },
  { id: 'With Driver', label: 'With Driver', render: 'driver' },
];

const CategoryCardVisual: React.FC<{
  item: (typeof CATEGORY_CARDS)[number];
}> = ({ item }) => {
  const [imgError, setImgError] = useState(false);

  if (item.render === 'luxury') {
    return <LuxuryBlackSedanIllustration />;
  }
  if (item.render === 'driver') {
    return <DriverWithCarIllustration />;
  }
  if (item.image && !imgError) {
    return (
      <img
        src={item.image}
        alt={`${item.label} category car`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
      />
    );
  }
  return (
    <div className="w-full h-full flex items-center justify-center text-[#061A3A]/40">
      <CarFront className="w-10 h-10" />
    </div>
  );
};

export const CategorySection: React.FC<CategorySectionProps> = ({
  selectedCategory,
  onSelectCategory,
}) => {
  return (
    <section
      id="categories"
      className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8"
    >
      {/* Centered Heading with Yellow Lines on Both Sides */}
      <div className="flex items-center justify-center gap-4 sm:gap-6 mb-6">
        <span className="h-[2.5px] w-12 sm:w-28 bg-[#FFC400] rounded-full" aria-hidden="true" />
        <h2 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#061A3A] tracking-tight text-center">
          Choose by Car Category
        </h2>
        <span className="h-[2.5px] w-12 sm:w-28 bg-[#FFC400] rounded-full" aria-hidden="true" />
      </div>

      {/* 6 Category Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {CATEGORY_CARDS.map((category) => {
          const isSelected = selectedCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => onSelectCategory(isSelected ? 'All' : category.id)}
              className={`group flex flex-col items-center rounded-xl p-2.5 pb-3 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC400] ${
                isSelected
                  ? 'bg-white ring-2 ring-[#FFC400] shadow-md -translate-y-0.5'
                  : 'bg-[#EEF3F9] hover:bg-white shadow-[0_3px_10px_rgba(6,26,58,0.05)] hover:shadow-[0_10px_22px_rgba(6,26,58,0.1)] hover:-translate-y-1 border border-slate-200/70'
              }`}
            >
              <div className="w-full aspect-[16/10] rounded-lg overflow-hidden bg-[#F3F6FA] flex items-center justify-center mb-2">
                <CategoryCardVisual item={category} />
              </div>
              <span className="font-display text-sm sm:text-[15px] font-extrabold text-[#061A3A]">
                {category.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
