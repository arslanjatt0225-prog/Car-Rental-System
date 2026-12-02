import React, { useState } from 'react';
import { ArrowRight, Play, Car } from 'lucide-react';
import { HERO_IMAGE, LanguageCode } from '../data/rentalData';

interface HeroSectionProps {
  language: LanguageCode;
  onBookNowClick: () => void;
  onWatchVideoClick: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  language,
  onBookNowClick,
  onWatchVideoClick,
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="home"
      className="relative w-full overflow-hidden bg-[#061A3A] min-h-[380px] lg:h-[370px]"
    >
      {/* Background Photo */}
      {!imgError ? (
        <img
          src={HERO_IMAGE}
          alt="White sedan parked in front of Lahore Badshahi Mosque at sunset"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="absolute inset-0 w-full h-full object-cover object-[70%_58%] sm:object-[65%_58%] lg:object-[center_62%]"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-[#061A3A] via-[#0B2347] to-[#1a3a6b] flex items-center justify-end pr-16">
          <Car className="w-48 h-48 text-[#FFC400]/20" />
        </div>
      )}

      {/* Left Dark Navy Gradient Overlay matching reference mockup */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(6,26,58,0.95) 0%, rgba(6,26,58,0.84) 36%, rgba(6,26,58,0.36) 62%, rgba(6,26,58,0.10) 100%)',
        }}
        aria-hidden="true"
      />
      {/* Mobile subtle bottom scrim */}
      <div
        className="absolute inset-0 lg:hidden bg-gradient-to-t from-[#061A3A]/80 via-transparent to-[#061A3A]/30"
        aria-hidden="true"
      />

      {/* Left-Side Content */}
      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-start pt-8 sm:pt-9 pb-24 lg:pb-20">
        <div className="max-w-lg animate-crpk-fade-up">
          <p className="text-[11px] sm:text-xs font-bold tracking-[0.22em] text-white/95 uppercase mb-2">
            {language === 'Urdu' ? 'پاکستان میں رینٹ اے کار سروس' : 'RENT A CAR IN PAKISTAN'}
          </p>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold italic text-white leading-[1.1] tracking-tight mb-3 text-balance">
            Drive Your Journey
            <br />
            with <span className="text-[#FFC400]">CarRent PK</span>
          </h1>

          <p className="text-sm sm:text-[15px] text-white/90 leading-snug max-w-[380px] mb-5 font-normal">
            Reliable, affordable and comfortable car rental services for business, travel and
            everyday needs.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBookNowClick}
              className="group inline-flex items-center gap-2 bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm px-6 py-2.5 rounded-full shadow-[0_6px_18px_rgba(255,196,0,0.28)] hover:shadow-[0_10px_24px_rgba(255,196,0,0.42)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Book a Car Now</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2.4} />
            </button>

            <button
              type="button"
              onClick={onWatchVideoClick}
              className="inline-flex items-center gap-2 bg-[#061A3A]/50 hover:bg-[#061A3A]/80 backdrop-blur-[3px] text-white border border-white/85 hover:border-[#FFC400] font-semibold text-sm px-5 py-2.5 rounded-full hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC400]"
            >
              <span className="w-5 h-5 rounded-full bg-white text-[#061A3A] flex items-center justify-center">
                <Play className="w-2.5 h-2.5 fill-[#061A3A] ml-0.5" />
              </span>
              <span>Watch Video</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
