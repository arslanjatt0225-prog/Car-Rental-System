import { useEffect, useMemo, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { BookingSearchForm, SearchCriteria } from './components/BookingSearchForm';
import { BenefitsBar } from './components/BenefitsBar';
import { CategorySection } from './components/CategorySection';
import { FeaturedCarsSection } from './components/FeaturedCarsSection';
import { PromoBanner } from './components/PromoBanner';
import { Footer } from './components/Footer';
import { BookingModal, InfoModal, QuoteModal, VideoModal } from './components/Modals';
import { AuthModal } from './components/AuthModal';
import { CarsCatalogPage } from './components/CarsCatalogPage';
import { CarDetailsPage } from './components/CarDetailsPage';
import { CustomerAccountPage } from './components/CustomerAccountPage';
import { AdminDashboardPage } from './components/AdminDashboardPage';
import {
  DEFAULT_CARS,
  DEFAULT_LOCATIONS,
  formatLocationLabel,
  INFO_CONTENT,
} from './data/rentalData';
import { subscribeCars, subscribeLocations } from './lib/rentalService';
import {
  AppRoute,
  CarCategoryId,
  CarDocument,
  CurrencyCode,
  LanguageCode,
  LocationDocument,
  RentalMode,
} from './types/rental';

function getTodayOffset(daysToAdd: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysToAdd);
  return date.toISOString().split('T')[0];
}

function parseRouteFromPath(pathname: string): { route: AppRoute; carId?: string } {
  if (pathname.startsWith('/cars/')) {
    const carId = pathname.replace('/cars/', '').trim();
    return carId ? { route: 'car-detail', carId } : { route: 'cars' };
  }
  if (pathname === '/cars') return { route: 'cars' };
  if (pathname === '/account') return { route: 'account' };
  if (pathname === '/admin') return { route: 'admin' };
  if (pathname === '/login') return { route: 'login' };
  if (pathname === '/register') return { route: 'register' };
  return { route: 'home' };
}

export default function App() {
  const [routeState, setRouteState] = useState<{ route: AppRoute; carId?: string }>(() =>
    parseRouteFromPath(window.location.pathname)
  );
  const [activeNav, setActiveNav] = useState<string>('home');
  const [currency, setCurrency] = useState<CurrencyCode>('PKR');
  const [language, setLanguage] = useState<LanguageCode>('English');

  // Firestore Live Data
  const [liveCars, setLiveCars] = useState<CarDocument[]>([]);
  const [liveLocations, setLiveLocations] = useState<LocationDocument[]>([]);
  const [carsLoading, setCarsLoading] = useState(true);

  useEffect(() => {
    const unsubCars = subscribeCars(
      (items) => {
        setLiveCars(items);
        setCarsLoading(false);
      },
      () => setCarsLoading(false)
    );
    const unsubLocs = subscribeLocations((items) => {
      setLiveLocations(items);
    });
    return () => {
      unsubCars();
      unsubLocs();
    };
  }, []);

  const hasLiveCars = liveCars.length > 0;
  const cars = hasLiveCars ? liveCars : DEFAULT_CARS;
  const locations = liveLocations.length > 0 ? liveLocations : DEFAULT_LOCATIONS;

  const [searchCriteria, setSearchCriteria] = useState<SearchCriteria>({
    mode: 'rent',
    pickupLocation: formatLocationLabel(DEFAULT_LOCATIONS[0]),
    dropoffLocation: formatLocationLabel(DEFAULT_LOCATIONS[1]),
    pickupDate: getTodayOffset(1),
    dropoffDate: getTodayOffset(4),
    carType: 'All',
  });

  const [appliedSearch, setAppliedSearch] = useState<{
    pickupCity: string | null;
    carType: CarCategoryId | 'All';
    summary: string | null;
  }>({
    pickupCity: null,
    carType: 'All',
    summary: null,
  });

  const [selectedCategory, setSelectedCategory] = useState<CarCategoryId | 'All'>('All');
  const [favorites, setFavorites] = useState<string[]>([]);

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingCar, setBookingCar] = useState<CarDocument | null>(null);
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [infoModalKey, setInfoModalKey] = useState<keyof typeof INFO_CONTENT | null>(null);
  const [authModalState, setAuthModalState] = useState<{
    open: boolean;
    mode: 'login' | 'register' | 'forgot';
  }>({ open: false, mode: 'login' });

  const pickupSelectRef = useRef<HTMLSelectElement | null>(null);

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      setRouteState(parseRouteFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Open auth modal if landed directly on /login or /register
  useEffect(() => {
    if (routeState.route === 'login') {
      setAuthModalState({ open: true, mode: 'login' });
    } else if (routeState.route === 'register') {
      setAuthModalState({ open: true, mode: 'register' });
    }
  }, [routeState.route]);

  const navigateTo = (route: AppRoute, carId?: string) => {
    const pathMap: Record<AppRoute, string> = {
      home: '/',
      cars: '/cars',
      'car-detail': carId ? `/cars/${carId}` : '/cars',
      account: '/account',
      admin: '/admin',
      login: '/login',
      register: '/register',
    };
    const nextPath = pathMap[route];
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRouteState({ route, carId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (id: string) => {
    if (routeState.route !== 'home') {
      navigateTo('home');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectNav = (navId: string, mode?: RentalMode) => {
    setActiveNav(navId);
    if (mode) {
      setSearchCriteria((prev) => ({ ...prev, mode }));
      scrollToSection('booking-search');
      return;
    }
    const targetMap: Record<string, string> = {
      home: 'home',
      cars: 'cars',
      deals: 'deals',
      about: 'about',
      contact: 'footer',
    };
    const target = targetMap[navId];
    if (target) {
      scrollToSection(target);
    }
  };

  const handleOpenSearch = () => {
    scrollToSection('booking-search');
    window.setTimeout(() => {
      pickupSelectRef.current?.focus();
    }, 350);
  };

  const handleSearchSubmit = (criteria: SearchCriteria) => {
    const cityName = criteria.pickupLocation.split('—')[0].trim();
    const modeLabel =
      criteria.mode === 'long-term'
        ? 'Long Term'
        : criteria.mode === 'corporate'
        ? 'Corporate'
        : 'Daily';

    setSelectedCategory(criteria.carType);
    setAppliedSearch({
      pickupCity: cityName || null,
      carType: criteria.carType,
      summary: `${modeLabel} in ${cityName} (${criteria.pickupDate} → ${criteria.dropoffDate})`,
    });
    setActiveNav('cars');
    scrollToSection('cars');
  };

  const handleCategorySelect = (category: CarCategoryId | 'All') => {
    setSelectedCategory(category);
    setSearchCriteria((prev) => ({ ...prev, carType: category }));
    if (category === 'All') {
      setAppliedSearch((prev) => ({ ...prev, carType: 'All', summary: null }));
    } else {
      setAppliedSearch((prev) => ({ ...prev, carType: category }));
      scrollToSection('cars');
    }
  };

  const handleClearFilters = () => {
    setSelectedCategory('All');
    setSearchCriteria((prev) => ({ ...prev, carType: 'All' }));
    setAppliedSearch({ pickupCity: null, carType: 'All', summary: null });
  };

  const handleToggleFavorite = (carId: string) => {
    setFavorites((prev) =>
      prev.includes(carId) ? prev.filter((id) => id !== carId) : [...prev, carId]
    );
  };

  const handleOpenBookingForCar = (car: CarDocument | null) => {
    setBookingCar(car);
    setBookingModalOpen(true);
  };

  const displayedCars = useMemo(() => {
    const activeCat = selectedCategory !== 'All' ? selectedCategory : appliedSearch.carType;

    let filtered = cars.filter((car) => {
      const matchesCategory =
        activeCat === 'All' ||
        car.category === activeCat ||
        Boolean(car.secondaryCategories?.includes(activeCat));

      const matchesCity =
        !appliedSearch.pickupCity || car.locations?.includes(appliedSearch.pickupCity);

      return matchesCategory && matchesCity;
    });

    if (activeCat === 'All' && !appliedSearch.pickupCity) {
      filtered = filtered.filter((c) => c.featured);
    }

    return filtered;
  }, [cars, selectedCategory, appliedSearch]);

  const activeCarDetail = useMemo(() => {
    if (routeState.route !== 'car-detail' || !routeState.carId) return null;
    return cars.find((c) => c.id === routeState.carId) ?? cars[0] ?? null;
  }, [cars, routeState]);

  const renderMainContent = () => {
    if (routeState.route === 'cars') {
      return (
        <CarsCatalogPage
          cars={cars}
          locations={locations}
          loading={carsLoading && !hasLiveCars}
          currency={currency}
          favorites={favorites}
          initialCategory={selectedCategory}
          initialCity={appliedSearch.pickupCity || 'All'}
          onToggleFavorite={handleToggleFavorite}
          onSelectCarDetails={(car) => navigateTo('car-detail', car.id)}
          onBookCar={(car) => handleOpenBookingForCar(car)}
          onBackHome={() => navigateTo('home')}
        />
      );
    }

    if (routeState.route === 'car-detail' && activeCarDetail) {
      return (
        <CarDetailsPage
          car={activeCarDetail}
          locations={locations}
          currency={currency}
          onBack={() => navigateTo('cars')}
          onRequireAuth={() => setAuthModalState({ open: true, mode: 'login' })}
          onBookingComplete={() => navigateTo('account')}
        />
      );
    }

    if (routeState.route === 'account') {
      return (
        <CustomerAccountPage
          currency={currency}
          onBackHome={() => navigateTo('home')}
          onBrowseCars={() => navigateTo('cars')}
          onOpenAuth={() => setAuthModalState({ open: true, mode: 'login' })}
          onOpenAdmin={() => navigateTo('admin')}
        />
      );
    }

    if (routeState.route === 'admin') {
      return (
        <AdminDashboardPage
          cars={cars}
          locations={locations}
          hasLiveCars={hasLiveCars}
          currency={currency}
          onBackHome={() => navigateTo('home')}
          onOpenAuth={() => setAuthModalState({ open: true, mode: 'login' })}
        />
      );
    }

    // Default Homepage preserving exact CarRent PK design
    return (
      <>
        <HeroSection
          language={language}
          onBookNowClick={() => handleOpenBookingForCar(null)}
          onWatchVideoClick={() => setVideoModalOpen(true)}
        />

        <BookingSearchForm
          locations={locations}
          criteria={searchCriteria}
          onChangeCriteria={setSearchCriteria}
          onSearchSubmit={handleSearchSubmit}
          pickupInputRef={pickupSelectRef}
        />

        <BenefitsBar />

        <CategorySection
          selectedCategory={selectedCategory}
          onSelectCategory={handleCategorySelect}
        />

        <FeaturedCarsSection
          cars={displayedCars}
          loading={carsLoading && !hasLiveCars}
          currency={currency}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onBookCar={(car) => handleOpenBookingForCar(car)}
          onViewCarDetails={(car) => navigateTo('car-detail', car.id)}
          onViewAllCarsPage={() => navigateTo('cars')}
          activeCategoryFilter={selectedCategory}
          activeSearchSummary={appliedSearch.summary}
          onClearFilters={handleClearFilters}
        />

        <PromoBanner onGetQuoteClick={() => setQuoteModalOpen(true)} />
      </>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#07152E] overflow-x-hidden">
      <Navbar
        activeNav={activeNav}
        currentRoute={routeState.route}
        onSelectNav={handleSelectNav}
        onNavigateRoute={(r) => navigateTo(r)}
        currency={currency}
        onCurrencyChange={setCurrency}
        language={language}
        onLanguageChange={setLanguage}
        onOpenSearch={handleOpenSearch}
        onOpenBooking={() => handleOpenBookingForCar(null)}
        onOpenAuth={(mode) => setAuthModalState({ open: true, mode })}
        onOpenInfo={(key) => setInfoModalKey(key)}
      />

      <main className="flex-1">{renderMainContent()}</main>

      <Footer
        onNavigate={(sectionId, mode) => {
          if (mode) {
            setSearchCriteria((prev) => ({ ...prev, mode }));
          }
          scrollToSection(sectionId);
        }}
        onOpenInfo={(key) => setInfoModalKey(key)}
        onSelectCategoryFilter={(cat) => handleCategorySelect(cat)}
      />

      <BookingModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        cars={cars}
        locations={locations}
        selectedCar={bookingCar}
        searchCriteria={searchCriteria}
        currency={currency}
        onRequireAuth={() => {
          setBookingModalOpen(false);
          setAuthModalState({ open: true, mode: 'login' });
        }}
        onBookingSuccess={() => {
          setBookingModalOpen(false);
          navigateTo('account');
        }}
      />

      <QuoteModal
        isOpen={quoteModalOpen}
        onClose={() => setQuoteModalOpen(false)}
      />

      <VideoModal
        isOpen={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
        onBookNow={() => handleOpenBookingForCar(null)}
      />

      <InfoModal
        infoKey={infoModalKey}
        locations={locations}
        onClose={() => setInfoModalKey(null)}
        onBookNow={() => handleOpenBookingForCar(null)}
      />

      <AuthModal
        isOpen={authModalState.open}
        initialMode={authModalState.mode}
        onClose={() => {
          setAuthModalState((prev) => ({ ...prev, open: false }));
          if (routeState.route === 'login' || routeState.route === 'register') {
            navigateTo('home');
          }
        }}
      />
    </div>
  );
}
