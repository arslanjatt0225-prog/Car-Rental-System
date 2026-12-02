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
  UserCircle2,
  Shield,
  LogOut,
  CalendarCheck,
} from 'lucide-react';
import { CurrencyCode, LanguageCode, RentalMode, AppRoute } from '../types/rental';
import { BrandLogo } from './BrandLogo';
import { useAuth } from '../contexts/AuthContext';

interface NavbarProps {
  activeNav: string;
  currentRoute: AppRoute;
  onSelectNav: (navId: string, mode?: RentalMode) => void;
  onNavigateRoute: (route: AppRoute) => void;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  language: LanguageCode;
  onLanguageChange: (language: LanguageCode) => void;
  onOpenSearch: () => void;
  onOpenBooking: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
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
  currentRoute,
  onSelectNav,
  onNavigateRoute,
  currency,
  onCurrencyChange,
  language,
  onLanguageChange,
  onOpenSearch,
  onOpenBooking,
  onOpenAuth,
  onOpenInfo,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const { user, userProfile, isAdmin, logout } = useAuth();

  const handleNavClick = (item: { id: string; label: string; mode?: RentalMode }) => {
    setMobileMenuOpen(false);
    if (item.id === 'locations') {
      onSelectNav('locations');
      onOpenInfo('locations');
      return;
    }
    if (item.id === 'cars') {
      onNavigateRoute('cars');
      return;
    }
    onSelectNav(item.id, item.mode);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-sm">
      {/* Top Information Bar */}
      <div className="bg-[#061A3A] text-white text-xs">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left Contact Details */}
          <div className="flex items-center gap-2.5 sm:gap-4 overflow-hidden">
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
              className="hidden lg:flex items-center gap-1.5 text-white/95 hover:text-[#FFC400] transition-colors whitespace-nowrap"
            >
              <Mail className="w-3.5 h-3.5 text-white/90 shrink-0" />
              <span>booking@carrentpk.com</span>
            </a>
          </div>

          {/* Right Socials + Currency + Language + Auth Portal */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            <div className="hidden xl:flex items-center gap-3 text-white/90">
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

            <span className="hidden xl:block w-px h-3.5 bg-white/25 shrink-0" aria-hidden="true" />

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
            <div className="relative hidden sm:flex items-center">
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

            <span className="hidden sm:block w-px h-3.5 bg-white/25 shrink-0" aria-hidden="true" />

            {/* Account / Admin Access */}
            {user ? (
              <div className="relative flex items-center gap-2">
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => onNavigateRoute('admin')}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-bold text-[11px] cursor-pointer transition-colors ${
                      currentRoute === 'admin'
                        ? 'bg-[#FFC400] text-[#07152E]'
                        : 'bg-white/10 hover:bg-[#FFC400] text-[#FFC400] hover:text-[#07152E]'
                    }`}
                  >
                    <Shield className="w-3 h-3" />
                    <span>Admin</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((p) => !p)}
                  className="inline-flex items-center gap-1.5 text-white/95 hover:text-[#FFC400] font-semibold cursor-pointer whitespace-nowrap"
                >
                  <UserCircle2 className="w-3.5 h-3.5 text-[#FFC400]" />
                  <span className="max-w-[100px] truncate">
                    {userProfile?.fullName?.split(' ')[0] || 'Account'}
                  </span>
                  <ChevronDown className="w-3 h-3" />
                </button>

                {accountMenuOpen && (
                  <div className="absolute right-0 top-7 w-48 bg-white text-[#07152E] rounded-xl shadow-xl border border-slate-200 py-1.5 z-50">
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onNavigateRoute('account');
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs font-bold hover:bg-[#F3F6FA] flex items-center gap-2 cursor-pointer"
                    >
                      <CalendarCheck className="w-3.5 h-3.5 text-[#E0A800]" />
                      <span>My Bookings &amp; Profile</span>
                    </button>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          onNavigateRoute('admin');
                        }}
                        className="w-full px-3.5 py-2 text-left text-xs font-bold hover:bg-[#F3F6FA] flex items-center gap-2 cursor-pointer"
                      >
                        <Shield className="w-3.5 h-3.5 text-[#061A3A]" />
                        <span>Admin Dashboard</span>
                      </button>
                    )}
                    <div className="my-1 border-t border-slate-100" />
                    <button
                      type="button"
                      onClick={async () => {
                        setAccountMenuOpen(false);
                        await logout();
                        if (currentRoute === 'account' || currentRoute === 'admin') {
                          onNavigateRoute('home');
                        }
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="text-white/95 hover:text-[#FFC400] font-semibold cursor-pointer whitespace-nowrap"
                >
                  Login
                </button>
                <span className="text-white/30">/</span>
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="text-[#FFC400] hover:text-white font-bold cursor-pointer whitespace-nowrap"
                >
                  Register
                </button>
              </div>
            )}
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
            className="hidden xl:flex items-center gap-5 h-full"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                (currentRoute === 'home' && activeNav === item.id) ||
                (currentRoute === 'cars' && item.id === 'cars') ||
                (currentRoute === 'car-detail' && item.id === 'cars');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`group relative h-full px-2.5 flex items-center text-[14px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC400] ${
                    isActive
                      ? 'text-[#E0A800] bg-[#F3F6FA]/70'
                      : 'text-[#07152E] hover:text-[#E0A800]'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute left-0 right-0 bottom-0 h-[3px] bg-[#FFC400] origin-center transition-transform duration-200 ${
                      isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Compact Nav for lg screens (1024-1279px) */}
          <nav
            aria-label="Compact navigation"
            className="hidden lg:flex xl:hidden items-center gap-3 h-full"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                (currentRoute === 'home' && activeNav === item.id) ||
                (currentRoute === 'cars' && item.id === 'cars') ||
                (currentRoute === 'car-detail' && item.id === 'cars');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`group relative h-full px-2 flex items-center text-[13px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 ${
                    isActive
                      ? 'text-[#E0A800] bg-[#F3F6FA]/70'
                      : 'text-[#07152E] hover:text-[#E0A800]'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute left-0 right-0 bottom-0 h-[3px] bg-[#FFC400] origin-center transition-transform duration-200 ${
                      isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search cars"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#07152E] hover:bg-[#F3F6FA] hover:text-[#E0A800] transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC400]"
            >
              <Search className="w-5 h-5" strokeWidth={2.2} />
            </button>

            <button
              type="button"
              onClick={onOpenBooking}
              className="group hidden sm:inline-flex items-center gap-2 bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm px-5 py-2.5 rounded-full shadow-[0_4px_12px_rgba(255,196,0,0.28)] hover:shadow-[0_8px_18px_rgba(255,196,0,0.42)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#061A3A]"
            >
              <span>Book Now</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2.4} />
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
          <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-4 shadow-lg max-h-[82vh] overflow-y-auto">
            <nav className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  (currentRoute === 'home' && activeNav === item.id) ||
                  (currentRoute === 'cars' && item.id === 'cars');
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

            <div className="mt-3 pt-3 border-t border-slate-100 flex flex-col gap-2">
              {user ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigateRoute('account');
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-bold text-[#061A3A] bg-[#F3F6FA] flex items-center gap-2 cursor-pointer"
                  >
                    <CalendarCheck className="w-4 h-4 text-[#E0A800]" />
                    <span>My Bookings &amp; Profile</span>
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onNavigateRoute('admin');
                      }}
                      className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-bold text-white bg-[#061A3A] flex items-center gap-2 cursor-pointer"
                    >
                      <Shield className="w-4 h-4 text-[#FFC400]" />
                      <span>Admin Dashboard</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      setMobileMenuOpen(false);
                      await logout();
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs font-bold text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAuth('login');
                    }}
                    className="py-2.5 rounded-lg border border-slate-200 text-sm font-bold text-[#061A3A] cursor-pointer"
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAuth('register');
                    }}
                    className="py-2.5 rounded-lg bg-[#061A3A] text-sm font-bold text-white cursor-pointer"
                  >
                    Register
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenBooking();
                }}
                className="w-full mt-1 inline-flex items-center justify-center gap-2 bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm px-5 py-3 rounded-full cursor-pointer"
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
