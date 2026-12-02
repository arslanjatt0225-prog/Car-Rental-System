import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Facebook,
  Instagram,
  Youtube,
  Linkedin,
  ChevronDown,
  Search,
  ArrowRight,
  Menu,
  X,
} from 'lucide-react';
import { CurrencyCode, LanguageCode, RentalMode } from '../data/rentalData';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  activeNav: string;
  onSelectNav: (navId: string, mode?: RentalMode) => void;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  language: LanguageCode;
  onLanguageChange: (language: LanguageCode) => void;
  onOpenSearch: () => void;
  onOpenBooking: () => void;
  onOpenInfo: (key: 'locations' | 'terms' | 'privacy' | 'faqs' | 'careers') => void;
}

const NAV_ITEMS: Array<{ id: string; label: string; mode?: RentalMode }> = [
  { id: 'home', label: 'Home' },
  { id: 'cars', label: 'Cars' },
  { id: 'locations', label: 'Locations' },
  { id: 'deals', label: 'Deals' },
  { id: 'long-term', label: 'Long Term', mode: 'long-term' },
  { id: 'corporate', label: 'Corporate', mode: 'corporate' },
  { id: 'about', label: 'About Us' },
  { id: 'contact', label: 'Contact' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeNav,
  onSelectNav,
  currency,
  onCurrencyChange,
  language,
  onLanguageChange,
  onOpenSearch,
  onOpenBooking,
  onOpenInfo,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (item: { id: string; label: string; mode?: RentalMode }) => {
    setMobileMenuOpen(false);
    if (item.id === 'locations') {
      onSelectNav('locations');
      onOpenInfo('locations');
      return;
    }
    onSelectNav(item.id, item.mode);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-sm">
      {/* Top Information Bar */}
      <div className="bg-[#061A3A] text-white text-xs">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          {/* Left Contact Details */}
          <div className="flex items-center gap-3 sm:gap-5 overflow-hidden">
            <button
              type="button"
              onClick={() => onOpenInfo('locations')}
              className="flex items-center gap-1.5 text-white/95 hover:text-[#FFC400] transition-colors whitespace-nowrap cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-white/90 shrink-0" />
              <span>Lahore, Pakistan</span>
            </button>

            <span className="hidden sm:block w-px h-3.5 bg-white/25 shrink-0" aria-hidden="true" />

            <a
              href="tel:+923001234567"
              className="hidden sm:flex items-center gap-1.5 text-white/95 hover:text-[#FFC400] transition-colors whitespace-nowrap tabular-nums"
            >
              <Phone className="w-3.5 h-3.5 text-white/90 shrink-0" />
              <span>+92 300 123 4567</span>
            </a>

            <span className="hidden md:block w-px h-3.5 bg-white/25 shrink-0" aria-hidden="true" />

            <a
              href="mailto:booking@carrentpk.com"
              className="hidden md:flex items-center gap-1.5 text-white/95 hover:text-[#FFC400] transition-colors whitespace-nowrap"
            >
              <Mail className="w-3.5 h-3.5 text-white/90 shrink-0" />
              <span>booking@carrentpk.com</span>
            </a>
          </div>

          {/* Right Socials + Currency + Language */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <div className="hidden lg:flex items-center gap-3 text-white/90">
              <a
                href="#footer"
                aria-label="CarRent PK Facebook"
                className="hover:text-[#FFC400] transition-colors"
              >
                <Facebook className="w-3.5 h-3.5" />
              </a>
              <a
                href="#footer"
                aria-label="CarRent PK Instagram"
                className="hover:text-[#FFC400] transition-colors"
              >
                <Instagram className="w-3.5 h-3.5" />
              </a>
              <a
                href="#footer"
                aria-label="CarRent PK YouTube"
                className="hover:text-[#FFC400] transition-colors"
              >
                <Youtube className="w-3.5 h-3.5" />
              </a>
              <a
                href="#footer"
                aria-label="CarRent PK LinkedIn"
                className="hover:text-[#FFC400] transition-colors"
              >
                <Linkedin className="w-3.5 h-3.5" />
              </a>
            </div>

            <span className="hidden lg:block w-px h-3.5 bg-white/25 shrink-0" aria-hidden="true" />

            {/* Currency Selector */}
            <div className="relative flex items-center">
              <label htmlFor="currency-select" className="sr-only">
                Currency
              </label>
              <select
                id="currency-select"
                value={currency}
                onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
                className="appearance-none bg-transparent text-white font-medium pr-4 pl-1 py-0.5 text-xs cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FFC400] rounded"
              >
                <option value="PKR" className="bg-[#061A3A] text-white">
                  PKR
                </option>
                <option value="USD" className="bg-[#061A3A] text-white">
                  USD
                </option>
                <option value="AED" className="bg-[#061A3A] text-white">
                  AED
                </option>
              </select>
              <ChevronDown className="w-3 h-3 text-white/80 pointer-events-none -ml-3.5" />
            </div>

            <span className="w-px h-3.5 bg-white/25 shrink-0" aria-hidden="true" />

            {/* Language Selector */}
            <div className="relative flex items-center">
              <label htmlFor="language-select" className="sr-only">
                Language
              </label>
              <select
                id="language-select"
                value={language}
                onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
                className="appearance-none bg-transparent text-white font-medium pr-4 pl-1 py-0.5 text-xs cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FFC400] rounded"
              >
                <option value="English" className="bg-[#061A3A] text-white">
                  English
                </option>
                <option value="Urdu" className="bg-[#061A3A] text-white">
                  Urdu
                </option>
              </select>
              <ChevronDown className="w-3 h-3 text-white/80 pointer-events-none -ml-3.5" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
          {/* Logo */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick({ id: 'home', label: 'Home' });
            }}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC400] rounded-lg"
          >
            <BrandLogo variant="light" />
          </a>

          {/* Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden xl:flex items-center gap-6 h-full"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`relative h-full px-2.5 flex items-center text-[14px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC400] ${
                    isActive
                      ? 'text-[#E0A800] bg-[#F3F6FA]/70'
                      : 'text-[#07152E] hover:text-[#E0A800]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 bottom-0 h-[3px] bg-[#FFC400]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Compact Nav for lg screens (1024-1279px) */}
          <nav
            aria-label="Compact navigation"
            className="hidden lg:flex xl:hidden items-center gap-3.5 h-full"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`relative h-full px-2 flex items-center text-[13px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    isActive
                      ? 'text-[#E0A800] bg-[#F3F6FA]/70'
                      : 'text-[#07152E] hover:text-[#E0A800]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 bottom-0 h-[3px] bg-[#FFC400]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search cars"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#07152E] hover:bg-[#F3F6FA] hover:text-[#061A3A] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC400]"
            >
              <Search className="w-5 h-5" strokeWidth={2.2} />
            </button>

            <button
              type="button"
              onClick={onOpenBooking}
              className="hidden sm:inline-flex items-center gap-2 bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm px-5 py-2.5 rounded-full shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#061A3A]"
            >
              <span>Book Now</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2.4} />
            </button>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden w-11 h-11 rounded-lg flex items-center justify-center text-[#061A3A] hover:bg-[#F3F6FA] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-4 shadow-lg">
            <nav className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#F3F6FA] text-[#E0A800] border-b-2 border-[#FFC400]'
                        : 'text-[#07152E] hover:bg-[#F3F6FA]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
            <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-xs text-[#0B2347]/80 px-1">
                <span>+92 300 123 4567</span>
                <span>booking@carrentpk.com</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenBooking();
                }}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm px-5 py-3 rounded-full cursor-pointer"
              >
                <span>Book Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
