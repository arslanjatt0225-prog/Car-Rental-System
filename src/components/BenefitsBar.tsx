import React from 'react';
import {
  ShieldCheck,
  BadgePercent,
  Headphones,
  CarFront,
  CalendarCheck2,
  UserRound,
} from 'lucide-react';

const BENEFITS = [
  { id: 'maintained', line1: 'Well-Maintained', line2: 'Cars', Icon: ShieldCheck },
  { id: 'rates', line1: 'Affordable', line2: 'Rates', Icon: BadgePercent },
  { id: 'support', line1: '24/7', line2: 'Support', Icon: Headphones },
  { id: 'locations', line1: 'Multiple', line2: 'Locations', Icon: CarFront },
  { id: 'flexible', line1: 'Flexible', line2: 'Booking', Icon: CalendarCheck2 },
  { id: 'driver', line1: 'With or', line2: 'Without Driver', Icon: UserRound },
];

export const BenefitsBar: React.FC = () => {
  return (
    <section
      id="about"
      aria-label="Service benefits"
      className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-4"
    >
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 bg-white rounded-2xl border border-slate-200/80 shadow-[0_6px_22px_rgba(6,26,58,0.05)] py-2.5 overflow-hidden">
        {BENEFITS.map((item, idx) => {
          const { Icon } = item;
          return (
            <div
              key={item.id}
              className={`group flex items-center justify-center gap-3 px-3 py-3 transition-colors duration-150 hover:bg-[#F3F6FA]/70 ${
                idx < BENEFITS.length - 1 ? 'lg:border-r lg:border-slate-200/80' : ''
              }`}
            >
              <span className="w-10 h-10 rounded-xl bg-[#FFC400]/14 flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
                <Icon className="w-5 h-5 text-[#D99B00]" strokeWidth={2} />
              </span>
              <div className="flex flex-col leading-tight">
                <span className="text-xs sm:text-[13px] font-extrabold text-[#07152E]">
                  {item.line1}
                </span>
                <span className="text-xs sm:text-[13px] font-extrabold text-[#07152E]">
                  {item.line2}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
