import { useMemo, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { BookingSearchForm, SearchCriteria } from './components/BookingSearchForm';
import { BenefitsBar } from './components/BenefitsBar';
import { CategorySection } from './components/CategorySection';
import { FeaturedCarsSection } from './components/FeaturedCarsSection';
import { PromoBanner } from './components/PromoBanner';
import { Footer } from './components/Footer';
import { BookingModal, InfoModal, QuoteModal, VideoModal } from './components/Modals';
import {
  CarCategoryId,
  CarItem,
  CurrencyCode,
  FLEET_CARS,
  INFO_CONTENT,
  LanguageCode,
  LOCATIONS,
  RentalMode,
} from './data/rentalData';

function getTodayOffset(daysToAdd: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysToAdd);
  return date.toISOString().split('T')[0];
}

export default function App() {
  const [activeNav, setActiveNav] = useState<string>('home');
  const [currency, setCurrency] = useState<CurrencyCode>('PKR');
  const [language, setLanguage] = useState<LanguageCode>('English');

  const [searchCriteria, setSearchCriteria] = useState<SearchCriteria>({
    mode: 'rent',
    pickupLocation: LOCATIONS[0].label,
    dropoffLocation: LOCATIONS[1].label,
    pickupDate: getTodayOffset(0),
    dropoffDate: getTodayOffset(3),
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
  const [showAllCars, setShowAllCars] = useState<boolean>(false);
  const [favorites, setFavorites] = useState<string[]>([]);

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingCar, setBookingCar] = useState<CarItem | null>(null);
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [infoModalKey, setInfoModalKey] = useState<keyof typeof INFO_CONTENT | null>(null);

  const pickupSelectRef = useRef<HTMLSelectElement | null>(null);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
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
    setShowAllCars(true);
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
      setShowAllCars(true);
      setAppliedSearch((prev) => ({ ...prev, carType: category }));
      scrollToSection('cars');
    }
  };

  const handleClearFilters = () => {
    setSelectedCategory('All');
    setShowAllCars(false);
    setSearchCriteria((prev) => ({ ...prev, carType: 'All' }));
    setAppliedSearch({ pickupCity: null, carType: 'All', summary: null });
  };

  const handleToggleFavorite = (carId: string) => {
    setFavorites((prev) =>
      prev.includes(carId) ? prev.filter((id) => id !== carId) : [...prev, carId]
    );
  };

  const handleOpenBookingForCar = (car: CarItem | null) => {
    setBookingCar(car);
    setBookingModalOpen(true);
  };

  const displayedCars = useMemo(() => {
    const activeCat = selectedCategory !== 'All' ? selectedCategory : appliedSearch.carType;

    let filtered = FLEET_CARS.filter((car) => {
      const matchesCategory =
        activeCat === 'All' ||
        car.category === activeCat ||
        Boolean(car.secondaryCategories?.includes(activeCat));

      const matchesCity =
        !appliedSearch.pickupCity || car.locations.includes(appliedSearch.pickupCity);

      return matchesCategory && matchesCity;
    });

    if (activeCat === 'All' && !appliedSearch.pickupCity && !showAllCars) {
      filtered = filtered.filter((c) => c.featured);
    }

    return filtered;
  }, [selectedCategory, appliedSearch, showAllCars]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#07152E] overflow-x-hidden">
      <Navbar
        activeNav={activeNav}
        onSelectNav={handleSelectNav}
        currency={currency}
        onCurrencyChange={setCurrency}
        language={language}
        onLanguageChange={setLanguage}
        onOpenSearch={handleOpenSearch}
        onOpenBooking={() => handleOpenBookingForCar(null)}
        onOpenInfo={(key) => setInfoModalKey(key)}
      />

      <main className="flex-1">
        <HeroSection
          language={language}
          onBookNowClick={() => handleOpenBookingForCar(null)}
          onWatchVideoClick={() => setVideoModalOpen(true)}
        />

        <BookingSearchForm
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
          currency={currency}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onBookCar={(car) => handleOpenBookingForCar(car)}
          showAllCars={showAllCars}
          onToggleViewAll={() => setShowAllCars((prev) => !prev)}
          activeCategoryFilter={selectedCategory}
          activeSearchSummary={appliedSearch.summary}
          onClearFilters={handleClearFilters}
        />

        <PromoBanner onGetQuoteClick={() => setQuoteModalOpen(true)} />
      </main>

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
        selectedCar={bookingCar}
        searchCriteria={searchCriteria}
        currency={currency}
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
        onClose={() => setInfoModalKey(null)}
        onBookNow={() => handleOpenBookingForCar(null)}
      />
    </div>
  );
}
