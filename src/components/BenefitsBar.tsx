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
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 bg-white py-3">
        {BENEFITS.map((item, idx) => {
          const { Icon } = item;
          return (
            <div
              key={item.id}
              className={`flex items-center justify-center gap-3 px-3 py-2.5 ${
                idx < BENEFITS.length - 1 ? 'lg:border-r lg:border-slate-200/90' : ''
              }`}
            >
              <Icon className="w-7 h-7 text-[#E5A900] shrink-0" strokeWidth={1.85} />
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
