import React, { useState } from 'react';
import { ArrowRight, Mountain } from 'lucide-react';
import { PROMO_IMAGE } from '../data/rentalData';

interface PromoBannerProps {
  onGetQuoteClick: () => void;
}

export const PromoBanner: React.FC<PromoBannerProps> = ({ onGetQuoteClick }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="deals"
      aria-label="Special weekly and monthly rental discounts"
      className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6"
    >
      <div className="group relative rounded-2xl overflow-hidden bg-[#061A3A] shadow-[0_14px_36px_rgba(6,26,58,0.15)] hover:shadow-[0_18px_42px_rgba(6,26,58,0.2)] transition-shadow duration-300 min-h-[150px] flex flex-col lg:flex-row items-stretch">
        {/* Left Scenic Mountain Road Image with Seamless Navy Blend */}
        <div className="relative lg:w-[38%] min-h-[150px] lg:min-h-[156px] shrink-0 overflow-hidden">
          {!imgError ? (
            <img
              src={PROMO_IMAGE}
              alt="Scenic winding mountain road in northern Pakistan"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover object-center lg:absolute lg:inset-0 group-hover:scale-[1.04] transition-transform duration-500 ease-out"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#0B2347] to-[#1a3a6b] flex items-center justify-center">
              <Mountain className="w-14 h-14 text-[#FFC400]/30" />
            </div>
          )}
          <div
            className="hidden lg:block absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#061A3A] via-[#061A3A]/75 to-transparent"
            aria-hidden="true"
          />
          <div
            className="lg:hidden absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#061A3A] to-transparent"
            aria-hidden="true"
          />
        </div>

        {/* Right Navy Content */}
        <div className="flex-1 bg-[#061A3A] px-6 sm:px-8 lg:pr-9 lg:pl-2 py-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          {/* Headline */}
          <div>
            <h2 className="font-display text-2xl sm:text-[26px] font-extrabold text-white leading-tight text-balance">
              Plan Your Next Trip
              <br />
              with the <span className="text-[#FFC400]">Perfect Ride</span>
            </h2>
          </div>

          {/* Vertical Divider */}
          <div
            className="hidden md:block w-px h-14 bg-white/20 shrink-0"
            aria-hidden="true"
          />

          {/* Angled Yellow Ticket Discount Offer */}
          <div className="flex items-center gap-3.5">
            <svg
              viewBox="0 0 56 40"
              className="w-12 h-9 shrink-0 -rotate-6 transition-transform duration-200 group-hover:rotate-0"
              aria-hidden="true"
            >
              <path
                d="M4 6 H52 V14 A6 6 0 0 0 52 26 V34 H4 V26 A6 6 0 0 0 4 14 Z"
                fill="#FFC400"
              />
              <circle cx="21" cy="15" r="2.6" fill="#061A3A" />
              <circle cx="35" cy="25" r="2.6" fill="#061A3A" />
              <line
                x1="34"
                y1="13"
                x2="22"
                y2="27"
                stroke="#061A3A"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            <div>
              <p className="font-display text-base sm:text-lg font-extrabold text-white leading-tight">
                Special Discounts
              </p>
              <p className="text-xs sm:text-[13px] text-white/85 mt-0.5">
                on Weekly &amp; Monthly Rentals
              </p>
            </div>
          </div>

          {/* Pill Get a Quote Button */}
          <button
            type="button"
            onClick={onGetQuoteClick}
            className="group/cta w-full md:w-auto inline-flex items-center justify-center gap-2 bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm px-6 py-2.5 rounded-full shadow-[0_4px_14px_rgba(255,196,0,0.28)] hover:shadow-[0_8px_22px_rgba(255,196,0,0.45)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span>Get a Quote</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/cta:translate-x-0.5" strokeWidth={2.4} />
          </button>
        </div>
      </div>
    </section>
  );
};
