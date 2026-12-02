import React from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ variant = 'light' }) => {
  const isDark = variant === 'dark';

  return (
    <div className="flex items-center gap-2.5 shrink-0">
      {/* Curved Car Silhouette Mark matching reference mockup */}
      <svg
        viewBox="0 0 88 38"
        className="w-14 sm:w-16 h-8 shrink-0"
        aria-hidden="true"
      >
        {/* Upper yellow sleek car roofline */}
        <path
          d="M6 25 C16 14 31 5 52 5 C66 5 76 11 84 19 C71 14 58 11 45 11 C29 11 16 17 6 25 Z"
          fill="#FFC400"
        />
        {/* Lower navy/white body swoosh */}
        <path
          d="M2 29 C16 20 33 15 51 15 C65 15 76 19 86 26 C73 23 60 21 46 21 C30 21 17 24 2 29 Z"
          fill={isDark ? '#FFFFFF' : '#061A3A'}
        />
        {/* Dynamic wheel arches accent */}
        <path
          d="M18 30 A6.5 6.5 0 0 1 30 30"
          fill="none"
          stroke="#FFC400"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M58 30 A6.5 6.5 0 0 1 70 30"
          fill="none"
          stroke="#FFC400"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>

      <div className="flex flex-col leading-none">
        <span
          className={`font-display text-xl sm:text-[22px] font-extrabold tracking-tight ${
            isDark ? 'text-white' : 'text-[#061A3A]'
          }`}
        >
          CarRent{' '}
          <span className={isDark ? 'text-[#FFC400]' : 'text-[#FFC400]'}>
            PK
          </span>
        </span>
        <span
          className={`text-[9px] font-bold tracking-[0.2em] uppercase mt-0.5 ${
            isDark ? 'text-white/80' : 'text-[#07152E]'
          }`}
        >
          CAR RENTAL SERVICES
        </span>
      </div>
    </div>
  );
};
