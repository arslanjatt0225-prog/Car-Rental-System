import React from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Facebook,
  Instagram,
  Youtube,
  Linkedin,
} from 'lucide-react';
import { RentalMode } from '../data/rentalData';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onNavigate: (sectionId: string, mode?: RentalMode) => void;
  onOpenInfo: (key: 'locations' | 'terms' | 'privacy' | 'faqs' | 'careers') => void;
  onSelectCategoryFilter: (category: 'With Driver') => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onOpenInfo,
  onSelectCategoryFilter,
}) => {
  return (
    <footer id="footer" className="bg-[#061A3A] text-white mt-6">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.8fr_0.95fr_0.95fr_1.15fr_0.9fr] gap-8 lg:gap-0">
          {/* Column 1: Brand */}
          <div className="lg:pr-6">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              className="inline-block mb-4"
            >
              <BrandLogo variant="dark" />
            </a>
            <p className="text-sm font-medium text-white/90 leading-relaxed max-w-[220px]">
              Rent. Drive. Explore.
              <br />
              Anywhere in Pakistan.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:px-5 lg:border-l lg:border-white/15">
            <h3 className="font-display text-sm font-bold text-white mb-3.5">
              Quick Links
            </h3>
            <ul className="space-y-2 text-[13px] text-white/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-[#FFC400] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('cars')}
                  className="hover:text-[#FFC400] transition-colors cursor-pointer"
                >
                  Cars
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('deals')}
                  className="hover:text-[#FFC400] transition-colors cursor-pointer"
                >
                  Deals
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('locations')}
                  className="hover:text-[#FFC400] transition-colors cursor-pointer"
                >
                  Locations
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('footer')}
                  className="hover:text-[#FFC400] transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Our Services */}
          <div className="lg:px-5 lg:border-l lg:border-white/15">
            <h3 className="font-display text-sm font-bold text-white mb-3.5">
              Our Services
            </h3>
            <ul className="space-y-2 text-[13px] text-white/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('booking-search', 'rent')}
                  className="hover:text-[#FFC400] transition-colors cursor-pointer"
                >
                  Car Rental
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('booking-search', 'long-term')}
                  className="hover:text-[#FFC400] transition-colors cursor-pointer"
                >
                  Long Term Rental
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('booking-search', 'corporate')}
                  className="hover:text-[#FFC400] transition-colors cursor-pointer"
                >
                  Corporate Rental
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategoryFilter('With Driver')}
                  className="hover:text-[#FFC400] transition-colors cursor-pointer"
                >
                  With Driver
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('locations')}
                  className="hover:text-[#FFC400] transition-colors cursor-pointer"
                >
                  Airport Transfer
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Company */}
          <div className="lg:px-5 lg:border-l lg:border-white/15">
            <h3 className="font-display text-sm font-bold text-white mb-3.5">
              Company
            </h3>
            <ul className="space-y-2 text-[13px] text-white/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#FFC400] transition-colors cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('terms')}
                  className="hover:text-[#FFC400] transition-colors cursor-pointer"
                >
                  Terms &amp; Conditions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('privacy')}
                  className="hover:text-[#FFC400] transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('faqs')}
                  className="hover:text-[#FFC400] transition-colors cursor-pointer"
                >
                  FAQs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('careers')}
                  className="hover:text-[#FFC400] transition-colors cursor-pointer"
                >
                  Careers
                </button>
              </li>
            </ul>
          </div>

          {/* Column 5: Contact Us */}
          <div className="lg:px-5 lg:border-l lg:border-white/15">
            <h3 className="font-display text-sm font-bold text-white mb-3.5">
              Contact Us
            </h3>
            <ul className="space-y-2.5 text-[13px] text-white/85">
              <li>
                <a
                  href="tel:+923001234567"
                  className="inline-flex items-center gap-2 hover:text-[#FFC400] transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4 text-white/85 shrink-0" />
                  <span>+92 300 123 4567</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:booking@carrentpk.com"
                  className="inline-flex items-center gap-2 hover:text-[#FFC400] transition-colors"
                >
                  <Mail className="w-4 h-4 text-white/85 shrink-0" />
                  <span>booking@carrentpk.com</span>
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('locations')}
                  className="inline-flex items-center gap-2 hover:text-[#FFC400] transition-colors cursor-pointer"
                >
                  <MapPin className="w-4 h-4 text-white/85 shrink-0" />
                  <span>Lahore, Pakistan</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Column 6: Follow Us */}
          <div className="lg:pl-5 lg:border-l lg:border-white/15">
            <h3 className="font-display text-sm font-bold text-white mb-3.5">
              Follow Us
            </h3>
            <div className="flex items-center gap-2.5">
              {[
                { label: 'Facebook', Icon: Facebook },
                { label: 'Instagram', Icon: Instagram },
                { label: 'YouTube', Icon: Youtube },
                { label: 'LinkedIn', Icon: Linkedin },
              ].map(({ label, Icon }) => (
                <a
                  key={label}
                  href="#footer"
                  aria-label={`Follow CarRent PK on ${label}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenInfo('locations');
                  }}
                  className="w-8 h-8 rounded-full bg-white hover:bg-[#FFC400] text-[#061A3A] flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 shadow-xs hover:shadow-md"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Copyright Bar */}
      <div className="border-t border-white/10 bg-[#051530]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/60">
          <p>© {new Date().getFullYear()} CarRent PK. All rights reserved.</p>
          <p>Lahore · Islamabad · Karachi · Rawalpindi · Faisalabad · Multan</p>
        </div>
      </div>
    </footer>
  );
};
