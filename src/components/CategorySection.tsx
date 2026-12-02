import React, { useState } from 'react';
import { CarFront } from 'lucide-react';
import { CAR_IMAGES, CarCategoryId } from '../data/rentalData';

interface CategorySectionProps {
  selectedCategory: CarCategoryId | 'All';
  onSelectCategory: (category: CarCategoryId | 'All') => void;
}

const CATEGORY_CARDS: Array<{
  id: CarCategoryId;
  label: string;
  image: string;
  objectPosition?: string;
}> = [
  { id: 'Economy', label: 'Economy', image: CAR_IMAGES.yaris },
  { id: 'Sedan', label: 'Sedan', image: CAR_IMAGES.civicRs },
  { id: 'SUV', label: 'SUV', image: CAR_IMAGES.fortunerLegender },
  { id: 'Luxury', label: 'Luxury', image: CAR_IMAGES.luxury },
  { id: 'Family', label: 'Family', image: CAR_IMAGES.familyMpv },
  {
    id: 'With Driver',
    label: 'With Driver',
    image: CAR_IMAGES.chauffeur,
    objectPosition: 'object-[center_18%]',
  },
];

const CategoryCardVisual: React.FC<{
  item: (typeof CATEGORY_CARDS)[number];
}> = ({ item }) => {
  const [imgError, setImgError] = useState(false);

  if (!imgError) {
    return (
      <img
        src={item.image}
        alt={`${item.label} category car`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover ${
          item.objectPosition || 'object-center'
        } group-hover:scale-[1.06] transition-transform duration-300 ease-out`}
      />
    );
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F3F6FA] to-[#E2E8F0] text-[#061A3A]/50">
      <CarFront className="w-9 h-9 mb-1" />
      <span className="text-[11px] font-bold">{item.label}</span>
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
      className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9"
    >
      {/* Centered Heading with Yellow Accent Lines */}
      <div className="flex items-center justify-center gap-4 sm:gap-6 mb-7">
        <span className="h-[2.5px] w-12 sm:w-28 bg-[#FFC400] rounded-full" aria-hidden="true" />
        <h2 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#061A3A] tracking-tight text-center text-balance">
          Choose by Car Category
        </h2>
        <span className="h-[2.5px] w-12 sm:w-28 bg-[#FFC400] rounded-full" aria-hidden="true" />
      </div>

      {/* 6 Photorealistic Category Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {CATEGORY_CARDS.map((category) => {
          const isSelected = selectedCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => onSelectCategory(isSelected ? 'All' : category.id)}
              className={`group relative flex flex-col items-center rounded-2xl p-2.5 pb-3.5 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC400] ${
                isSelected
                  ? 'bg-white ring-2 ring-[#FFC400] shadow-[0_14px_28px_rgba(6,26,58,0.12)] -translate-y-1'
                  : 'bg-white hover:bg-white shadow-[0_4px_14px_rgba(6,26,58,0.05)] hover:shadow-[0_14px_28px_rgba(6,26,58,0.11)] hover:-translate-y-1 border border-slate-200/80 hover:border-[#FFC400]/75'
              }`}
            >
              <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#F3F6FA] flex items-center justify-center mb-2.5">
                <CategoryCardVisual item={category} />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061A3A]/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  aria-hidden="true"
                />
              </div>
              <span
                className={`font-display text-sm sm:text-[15px] font-extrabold transition-colors duration-200 ${
                  isSelected
                    ? 'text-[#D99B00]'
                    : 'text-[#061A3A] group-hover:text-[#0B2347]'
                }`}
              >
                {category.label}
              </span>
              <span
                className={`mt-1 h-[2px] rounded-full bg-[#FFC400] transition-all duration-200 ${
                  isSelected ? 'w-10 opacity-100' : 'w-0 opacity-0 group-hover:w-8 group-hover:opacity-100'
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
    </section>
  );
};
