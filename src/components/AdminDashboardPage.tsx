import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  CarFront,
  CheckCircle2,
  Database,
  Edit3,
  LayoutDashboard,
  Lock,
  MapPin,
  MessageSquare,
  Plus,
  Search,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { CAR_IMAGES, CATEGORY_LIST, formatCurrency } from '../data/rentalData';
import {
  adminDeleteCar,
  adminDeleteLocation,
  adminSaveCar,
  adminSaveLocation,
  adminUpdateBookingStatus,
  adminUpdateInquiryStatus,
  seedInitialCatalogIfEmpty,
  subscribeAllBookings,
  subscribeAllInquiries,
  subscribeAllUsers,
  uploadCarImageFile,
} from '../lib/rentalService';
import {
  BookingDocument,
  BookingStatus,
  CarCategoryId,
  CarDocument,
  CurrencyCode,
  InquiryDocument,
  InquiryStatus,
  LocationDocument,
  PaymentStatus,
  UserProfile,
} from '../types/rental';

interface AdminDashboardPageProps {
  cars: CarDocument[];
  locations: LocationDocument[];
  hasLiveCars: boolean;
  currency: CurrencyCode;
  onBackHome: () => void;
  onOpenAuth: () => void;
}

type AdminTab =
  | 'overview'
  | 'cars'
  | 'bookings'
  | 'customers'
  | 'locations'
  | 'inquiries';

const ALL_CITIES = ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Faisalabad', 'Multan'];

const AdminFleetCarImage: React.FC<{ car: CarDocument }> = ({ car }) => {
  const [imgError, setImgError] = useState(false);
  const src = car.images?.[0];

  if (!src || imgError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#F3F6FA] text-[#061A3A]/45">
        <CarFront className="w-10 h-10 mb-1" />
        <span className="text-[11px] font-semibold">{car.name}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={car.name}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`w-full h-full object-cover ${
        car.category === 'With Driver' ? 'object-[center_18%]' : 'object-center'
      } group-hover:scale-[1.04] transition-transform duration-300 ease-out`}
    />
  );
};

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  cars,
  locations,
  hasLiveCars,
  currency,
  onBackHome,
  onOpenAuth,
}) => {
  const { user, isAdmin, authReady } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  const [bookings, setBookings] = useState<BookingDocument[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [inquiries, setInquiries] = useState<InquiryDocument[]>([]);
  const [seeding, setSeeding] = useState(false);
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  // Filters
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<BookingStatus | 'All'>('All');
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [selectedBookingDetail, setSelectedBookingDetail] =
    useState<BookingDocument | null>(null);
  const [selectedInquiryDetail, setSelectedInquiryDetail] =
    useState<InquiryDocument | null>(null);

  // Car form modal state
  const [carModalOpen, setCarModalOpen] = useState(false);
  const [editingCar, setEditingCar] = useState<CarDocument | null>(null);
  const [carForm, setCarForm] = useState({
    name: '',
    brand: 'Toyota',
    model: '',
    category: 'Sedan' as CarCategoryId,
    registrationNumber: '',
    imageUrl: CAR_IMAGES.corolla as string,
    seats: 5,
    transmission: 'Automatic' as 'Automatic' | 'Manual',
    fuelType: 'Petrol' as 'Petrol' | 'Diesel' | 'Hybrid' | 'Electric',
    dailyPricePkr: 7500,
    weeklyPricePkr: 46500,
    monthlyPricePkr: 175000,
    description: '',
    available: true,
    withDriverAvailable: true,
    featured: false,
    locations: ['Lahore', 'Islamabad'] as string[],
  });
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [savingCar, setSavingCar] = useState(false);
  const [deleteCarTarget, setDeleteCarTarget] = useState<CarDocument | null>(null);

  // Location form modal state
  const [locModalOpen, setLocModalOpen] = useState(false);
  const [editingLoc, setEditingLoc] = useState<LocationDocument | null>(null);
  const [locForm, setLocForm] = useState({
    name: '',
    city: 'Lahore',
    address: '',
    hours: 'Open 24/7',
    active: true,
  });
  const [savingLoc, setSavingLoc] = useState(false);
  const [deleteLocTarget, setDeleteLocTarget] = useState<LocationDocument | null>(null);

  useEffect(() => {
    if (!authReady || !user || !isAdmin) return;
    const unsubBookings = subscribeAllBookings(setBookings);
    const unsubUsers = subscribeAllUsers(setCustomers);
    const unsubInquiries = subscribeAllInquiries(setInquiries);
    return () => {
      unsubBookings();
      unsubUsers();
      unsubInquiries();
    };
  }, [authReady, user, isAdmin]);

  const stats = useMemo(() => {
    const pending = bookings.filter((b) => b.status === 'Pending').length;
    const confirmed = bookings.filter((b) => b.status === 'Confirmed').length;
    const active = bookings.filter((b) => b.status === 'Active').length;
    const completed = bookings.filter((b) => b.status === 'Completed').length;
    const revenuePkr = bookings
      .filter((b) => b.paymentStatus === 'Paid' || b.status === 'Completed')
      .reduce((acc, b) => acc + (b.totalPricePkr || 0), 0);
    return {
      totalCars: hasLiveCars ? cars.length : 0,
      totalCustomers: customers.filter((c) => c.role === 'customer').length,
      totalBookings: bookings.length,
      pending,
      confirmed,
      active,
      completed,
      revenuePkr,
    };
  }, [cars, hasLiveCars, customers, bookings]);

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return bookings.filter((b) => {
      if (bookingStatusFilter !== 'All' && b.status !== bookingStatusFilter) return false;
      if (
        q &&
        !`${b.bookingRef} ${b.customerName} ${b.customerPhone} ${b.carName}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [bookings, bookingSearch, bookingStatusFilter]);

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    return customers.filter((c) => {
      if (!q) return true;
      return `${c.fullName} ${c.email} ${c.phone}`.toLowerCase().includes(q);
    });
  }, [customers, customerSearch]);

  if (!authReady) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#F3F6FA]">
        <div className="text-sm font-bold text-[#061A3A]">Verifying administrator access...</div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-[75vh] bg-[#F3F6FA] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-lg p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-[#061A3A] text-[#FFC400] flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="font-display text-xl font-extrabold text-[#061A3A] mb-2">
            Administrator Access Required
          </h1>
          <p className="text-sm text-[#0B2347]/80 mb-5">
            {user
              ? `Signed in as ${user.email}, which does not have administrator privileges in Firestore.`
              : 'Please sign in with an authorized CarRent PK administrator account.'}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {!user && (
              <button
                type="button"
                onClick={onOpenAuth}
                className="bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm px-6 py-2.5 rounded-full cursor-pointer"
              >
                Admin Sign In
              </button>
            )}
            <button
              type="button"
              onClick={onBackHome}
              className="border border-slate-300 text-[#061A3A] font-bold text-sm px-5 py-2.5 rounded-full cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSeedDatabase = async () => {
    setSeeding(true);
    setBannerMsg(null);
    try {
      const res = await seedInitialCatalogIfEmpty();
      setBannerMsg(
        `Database synced: ${res.carsSeeded} cars and ${res.locationsSeeded} locations added to Firestore.`
      );
    } catch (err) {
      setBannerMsg(err instanceof Error ? err.message : 'Unable to initialize database.');
    } finally {
      setSeeding(false);
    }
  };

  const openAddCar = () => {
    setEditingCar(null);
    setCarForm({
      name: '',
      brand: 'Toyota',
      model: '',
      category: 'Sedan',
      registrationNumber: '',
      imageUrl: CAR_IMAGES.corolla,
      seats: 5,
      transmission: 'Automatic',
      fuelType: 'Petrol',
      dailyPricePkr: 7500,
      weeklyPricePkr: 46500,
      monthlyPricePkr: 175000,
      description: '',
      available: true,
      withDriverAvailable: true,
      featured: false,
      locations: ['Lahore', 'Islamabad'],
    });
    setUploadPct(null);
    setCarModalOpen(true);
  };

  const openEditCar = (car: CarDocument) => {
    setEditingCar(car);
    setCarForm({
      name: car.name,
      brand: car.brand,
      model: car.model,
      category: car.category,
      registrationNumber: car.registrationNumber,
      imageUrl: car.images?.[0] || CAR_IMAGES.corolla,
      seats: car.seats,
      transmission: car.transmission,
      fuelType: car.fuelType,
      dailyPricePkr: car.dailyPricePkr,
      weeklyPricePkr: car.weeklyPricePkr,
      monthlyPricePkr: car.monthlyPricePkr,
      description: car.description,
      available: car.available,
      withDriverAvailable: car.withDriverAvailable,
      featured: car.featured,
      locations: car.locations || ['Lahore'],
    });
    setUploadPct(null);
    setCarModalOpen(true);
  };

  const handleCarImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const tempId = editingCar?.id || `car-${Date.now()}`;
    try {
      setUploadPct(5);
      const url = await uploadCarImageFile(tempId, file, setUploadPct);
      setCarForm((prev) => ({ ...prev, imageUrl: url }));
      setUploadPct(100);
    } catch (err) {
      setBannerMsg(
        err instanceof Error
          ? `Image upload failed (${err.message}). You can paste a direct image URL instead.`
          : 'Image upload failed.'
      );
      setUploadPct(null);
    }
  };

  const handleSaveCar = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCar(true);
    try {
      await adminSaveCar(
        {
          name: carForm.name,
          brand: carForm.brand,
          model: carForm.model,
          category: carForm.category,
          secondaryCategories: editingCar?.secondaryCategories || [],
          registrationNumber: carForm.registrationNumber,
          images: [carForm.imageUrl || CAR_IMAGES.corolla],
          seats: Number(carForm.seats),
          transmission: carForm.transmission,
          fuelType: carForm.fuelType,
          dailyPricePkr: Number(carForm.dailyPricePkr),
          weeklyPricePkr: Number(carForm.weeklyPricePkr),
          monthlyPricePkr: Number(carForm.monthlyPricePkr),
          description: carForm.description,
          available: carForm.available,
          withDriverAvailable: carForm.withDriverAvailable,
          featured: carForm.featured,
          locations: carForm.locations,
        },
        editingCar?.id
      );
      setCarModalOpen(false);
      setBannerMsg(editingCar ? `${carForm.name} updated.` : `${carForm.name} added to fleet.`);
    } catch (err) {
      setBannerMsg(err instanceof Error ? err.message : 'Failed to save vehicle.');
    } finally {
      setSavingCar(false);
    }
  };

  const handleSaveLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingLoc(true);
    try {
      await adminSaveLocation(locForm, editingLoc?.id);
      setLocModalOpen(false);
      setBannerMsg(editingLoc ? 'Location updated.' : 'Location added.');
    } catch (err) {
      setBannerMsg(err instanceof Error ? err.message : 'Failed to save location.');
    } finally {
      setSavingLoc(false);
    }
  };

  return (
    <div className="bg-[#F3F6FA] min-h-[82vh] pb-14">
      {/* Top Admin Header */}
      <div className="bg-[#061A3A] text-white py-6">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FFC400] hover:text-white mb-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Storefront</span>
            </button>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
              CarRent PK Admin Dashboard
            </h1>
            <p className="text-xs text-white/75 mt-0.5">
              Signed in as verified administrator ({user.email})
            </p>
          </div>

          {!hasLiveCars && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedDatabase}
              className="inline-flex items-center gap-2 bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-xs sm:text-sm px-5 py-2.5 rounded-full cursor-pointer"
            >
              <Database className="w-4 h-4" />
              <span>{seeding ? 'Initializing Firestore...' : 'Initialize Fleet & Hubs in Firestore'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white border-b border-slate-200 sticky top-[108px] z-30">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto py-2">
          {(
            [
              { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
              { id: 'cars', label: `Cars (${hasLiveCars ? cars.length : 0})`, Icon: CarFront },
              { id: 'bookings', label: `Bookings (${bookings.length})`, Icon: CalendarCheck },
              { id: 'customers', label: `Customers (${customers.length})`, Icon: Users },
              { id: 'locations', label: `Locations (${locations.length})`, Icon: MapPin },
              { id: 'inquiries', label: `Inquiries (${inquiries.length})`, Icon: MessageSquare },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors ${
                activeTab === id
                  ? 'bg-[#061A3A] text-[#FFC400]'
                  : 'text-[#07152E] hover:bg-[#F3F6FA]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        {bannerMsg && (
          <div className="flex items-center justify-between gap-3 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {bannerMsg}
            </span>
            <button type="button" onClick={() => setBannerMsg(null)} className="cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Total Cars', value: stats.totalCars },
                { label: 'Total Customers', value: stats.totalCustomers },
                { label: 'Total Bookings', value: stats.totalBookings },
                {
                  label: 'Total Revenue',
                  value: formatCurrency(stats.revenuePkr, currency),
                  highlight: true,
                },
                { label: 'Pending Bookings', value: stats.pending },
                { label: 'Confirmed Bookings', value: stats.confirmed },
                { label: 'Active Rentals', value: stats.active },
                { label: 'Completed Rentals', value: stats.completed },
              ].map((card) => (
                <div
                  key={card.label}
                  className={`rounded-2xl p-5 border shadow-[0_6px_20px_rgba(6,26,58,0.05)] transition-transform duration-200 hover:-translate-y-0.5 ${
                    card.highlight
                      ? 'bg-[#061A3A] text-white border-[#061A3A]'
                      : 'bg-white text-[#061A3A] border-slate-200/80'
                  }`}
                >
                  <p
                    className={`text-xs font-bold uppercase tracking-wider ${
                      card.highlight ? 'text-white/75' : 'text-[#0B2347]/65'
                    }`}
                  >
                    {card.label}
                  </p>
                  <p
                    className={`font-display text-2xl font-extrabold mt-1 tabular-nums ${
                      card.highlight ? 'text-[#FFC400]' : 'text-[#061A3A]'
                    }`}
                  >
                    {card.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Recent Bookings */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_6px_20px_rgba(6,26,58,0.05)]">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg font-extrabold text-[#061A3A]">
                  Recent Reservations
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('bookings')}
                  className="text-xs font-bold text-[#061A3A] underline decoration-[#FFC400] decoration-2 cursor-pointer"
                >
                  Manage All Bookings
                </button>
              </div>
              {bookings.length === 0 ? (
                <p className="text-sm text-[#0B2347]/70">No bookings recorded in Firestore yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="border-b border-slate-200 text-[#0B2347]/70 text-xs uppercase">
                      <tr>
                        <th className="py-2.5 pr-4">Ref</th>
                        <th className="py-2.5 pr-4">Customer</th>
                        <th className="py-2.5 pr-4">Vehicle</th>
                        <th className="py-2.5 pr-4">Dates</th>
                        <th className="py-2.5 pr-4">Total</th>
                        <th className="py-2.5 pr-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {bookings.slice(0, 6).map((b) => (
                        <tr key={b.id}>
                          <td className="py-3 pr-4 font-bold tabular-nums">{b.bookingRef}</td>
                          <td className="py-3 pr-4">{b.customerName}</td>
                          <td className="py-3 pr-4 font-semibold">{b.carName}</td>
                          <td className="py-3 pr-4 tabular-nums text-xs">
                            {b.pickupDateTime.split('T')[0]} → {b.returnDateTime.split('T')[0]}
                          </td>
                          <td className="py-3 pr-4 font-bold tabular-nums">
                            {formatCurrency(b.totalPricePkr, currency)}
                          </td>
                          <td className="py-3 pr-4 font-bold">{b.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* CARS TAB */}
        {activeTab === 'cars' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-extrabold text-[#061A3A]">
                Fleet Management
              </h2>
              <button
                type="button"
                onClick={openAddCar}
                className="inline-flex items-center gap-2 bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm px-5 py-2.5 rounded-full cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Car</span>
              </button>
            </div>

            {!hasLiveCars ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
                <p className="text-sm text-[#0B2347]/80 mb-4">
                  Your live Firestore <code>cars</code> collection is empty. Click below to seed the
                  initial 8 CarRent PK vehicles or add your first car manually.
                </p>
                <button
                  type="button"
                  onClick={handleSeedDatabase}
                  className="bg-[#061A3A] text-[#FFC400] font-bold text-sm px-6 py-2.5 rounded-full cursor-pointer"
                >
                  Seed Initial Fleet to Firestore
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {cars.map((car) => (
                  <div
                    key={car.id}
                    className="group bg-white rounded-2xl border border-slate-200/85 hover:border-[#FFC400]/75 overflow-hidden shadow-[0_6px_20px_rgba(6,26,58,0.05)] hover:shadow-[0_14px_28px_rgba(6,26,58,0.1)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col"
                  >
                    <div className="relative aspect-[16/10] bg-[#F3F6FA] overflow-hidden">
                      <AdminFleetCarImage car={car} />
                      <span
                        className={`absolute top-3 left-3 text-[11px] font-bold px-2.5 py-1 rounded ${
                          car.available
                            ? 'bg-emerald-600 text-white'
                            : 'bg-red-600 text-white'
                        }`}
                      >
                        {car.available ? 'Available' : 'Unavailable'}
                      </span>
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <h3 className="font-display font-extrabold text-[#061A3A]">
                            {car.name}
                          </h3>
                          <p className="text-xs text-[#0B2347]/70">
                            {car.category} · {car.registrationNumber}
                          </p>
                        </div>
                        <span className="font-bold text-sm text-[#D99B00] tabular-nums">
                          {formatCurrency(car.dailyPricePkr, currency)}/d
                        </span>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await adminSaveCar(
                                { ...car, available: !car.available },
                                car.id
                              );
                              setBannerMsg(
                                `${car.name} marked ${!car.available ? 'Available' : 'Unavailable'}.`
                              );
                            } catch (err) {
                              setBannerMsg(
                                err instanceof Error ? err.message : 'Unable to update vehicle status.'
                              );
                            }
                          }}
                          className="text-xs font-bold text-[#061A3A] hover:text-[#E0A800] cursor-pointer"
                        >
                          {car.available ? 'Mark Unavailable' : 'Mark Available'}
                        </button>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditCar(car)}
                            aria-label={`Edit ${car.name}`}
                            className="p-2 rounded-lg bg-[#F3F6FA] hover:bg-[#FFC400] text-[#061A3A] cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteCarTarget(car)}
                            aria-label={`Delete ${car.name}`}
                            className="p-2 rounded-lg bg-red-50 hover:bg-red-600 text-red-600 hover:text-white cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* BOOKINGS TAB */}
        {activeTab === 'bookings' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-extrabold text-[#061A3A]">
                Booking Management
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-1.5">
                  <Search className="w-4 h-4 text-[#E0A800] mr-2" />
                  <input
                    type="text"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder="Search ref, customer, car..."
                    className="bg-transparent text-xs focus:outline-none"
                  />
                </div>
                <select
                  value={bookingStatusFilter}
                  onChange={(e) =>
                    setBookingStatusFilter(e.target.value as BookingStatus | 'All')
                  }
                  className="bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer"
                >
                  <option value="All">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            {filteredBookings.length === 0 ? (
              <p className="text-sm text-[#0B2347]/70 py-6 text-center">
                No bookings match this filter.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="border-b border-slate-200 text-xs uppercase text-[#0B2347]/70">
                    <tr>
                      <th className="py-2.5 pr-3">Ref</th>
                      <th className="py-2.5 pr-3">Customer</th>
                      <th className="py-2.5 pr-3">Car</th>
                      <th className="py-2.5 pr-3">Dates</th>
                      <th className="py-2.5 pr-3">Amount</th>
                      <th className="py-2.5 pr-3">Booking Status</th>
                      <th className="py-2.5 pr-3">Payment</th>
                      <th className="py-2.5">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredBookings.map((b) => (
                      <tr key={b.id}>
                        <td className="py-3 pr-3 font-bold tabular-nums">{b.bookingRef}</td>
                        <td className="py-3 pr-3">
                          <div className="font-semibold">{b.customerName}</div>
                          <div className="text-[11px] text-[#0B2347]/65 tabular-nums">
                            {b.customerPhone}
                          </div>
                        </td>
                        <td className="py-3 pr-3 font-semibold">{b.carName}</td>
                        <td className="py-3 pr-3 text-xs tabular-nums">
                          {b.pickupDateTime.split('T')[0]} → {b.returnDateTime.split('T')[0]}
                        </td>
                        <td className="py-3 pr-3 font-bold tabular-nums">
                          {formatCurrency(b.totalPricePkr, currency)}
                        </td>
                        <td className="py-3 pr-3">
                          <select
                            value={b.status}
                            onChange={async (e) => {
                              try {
                                const nextStatus = e.target.value as BookingStatus;
                                await adminUpdateBookingStatus(
                                  b,
                                  nextStatus,
                                  b.paymentStatus
                                );
                                setBannerMsg(`Booking #${b.bookingRef} marked ${nextStatus}.`);
                              } catch (err) {
                                setBannerMsg(
                                  err instanceof Error ? err.message : 'Failed to update booking.'
                                );
                              }
                            }}
                            className="bg-[#F3F6FA] border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold cursor-pointer"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Active">Active</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="py-3 pr-3">
                          <select
                            value={b.paymentStatus}
                            onChange={async (e) => {
                              try {
                                const nextPay = e.target.value as PaymentStatus;
                                await adminUpdateBookingStatus(
                                  b,
                                  b.status,
                                  nextPay
                                );
                                setBannerMsg(
                                  `Payment for #${b.bookingRef} updated to ${nextPay}.`
                                );
                              } catch (err) {
                                setBannerMsg(
                                  err instanceof Error ? err.message : 'Failed to update payment.'
                                );
                              }
                            }}
                            className="bg-[#F3F6FA] border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold cursor-pointer"
                          >
                            <option value="Unpaid">Unpaid</option>
                            <option value="Paid">Paid</option>
                            <option value="Partially Paid">Partially Paid</option>
                            <option value="Refunded">Refunded</option>
                          </select>
                        </td>
                        <td className="py-3">
                          <button
                            type="button"
                            onClick={() => setSelectedBookingDetail(b)}
                            className="text-xs font-bold text-[#061A3A] underline decoration-[#FFC400] decoration-2 cursor-pointer"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* CUSTOMERS TAB */}
        {activeTab === 'customers' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-extrabold text-[#061A3A]">
                Registered Customers ({filteredCustomers.length})
              </h2>
              <div className="flex items-center bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-1.5">
                <Search className="w-4 h-4 text-[#E0A800] mr-2" />
                <input
                  type="text"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Search name, email, phone..."
                  className="bg-transparent text-xs focus:outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-[#0B2347]/70">
                  <tr>
                    <th className="py-2.5 pr-4">Name</th>
                    <th className="py-2.5 pr-4">Email</th>
                    <th className="py-2.5 pr-4">Phone</th>
                    <th className="py-2.5 pr-4">Role</th>
                    <th className="py-2.5">Bookings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCustomers.map((c) => {
                    const count = bookings.filter((b) => b.customerId === c.uid).length;
                    return (
                      <tr key={c.uid}>
                        <td className="py-3 pr-4 font-bold">{c.fullName}</td>
                        <td className="py-3 pr-4">{c.email}</td>
                        <td className="py-3 pr-4 tabular-nums">{c.phone || '—'}</td>
                        <td className="py-3 pr-4 uppercase text-xs font-bold">{c.role}</td>
                        <td className="py-3">
                          <button
                            type="button"
                            onClick={() => setSelectedCustomerId(c.uid)}
                            className="text-xs font-bold text-[#061A3A] underline decoration-[#FFC400] decoration-2 cursor-pointer"
                          >
                            {count} {count === 1 ? 'booking' : 'bookings'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* LOCATIONS TAB */}
        {activeTab === 'locations' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-extrabold text-[#061A3A]">
                Pickup &amp; Drop-off Locations
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditingLoc(null);
                  setLocForm({
                    name: '',
                    city: 'Lahore',
                    address: '',
                    hours: 'Open 24/7',
                    active: true,
                  });
                  setLocModalOpen(true);
                }}
                className="inline-flex items-center gap-2 bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm px-5 py-2.5 rounded-full cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Location</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {locations.map((loc) => (
                <div
                  key={loc.id}
                  className="bg-white rounded-2xl border border-slate-200/85 p-4 shadow-[0_6px_20px_rgba(6,26,58,0.05)] hover:shadow-md transition-shadow flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-display font-extrabold text-[#061A3A]">
                        {loc.city} — {loc.name}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          loc.active
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {loc.active ? 'Active' : 'Disabled'}
                      </span>
                    </div>
                    <p className="text-xs text-[#0B2347]/75">{loc.address}</p>
                    <p className="text-[11px] text-[#0B2347]/60 mt-1">{loc.hours}</p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingLoc(loc);
                        setLocForm({
                          name: loc.name,
                          city: loc.city,
                          address: loc.address,
                          hours: loc.hours,
                          active: loc.active,
                        });
                        setLocModalOpen(true);
                      }}
                      className="p-2 rounded-lg bg-[#F3F6FA] hover:bg-[#FFC400] cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteLocTarget(loc)}
                      className="p-2 rounded-lg bg-red-50 hover:bg-red-600 text-red-600 hover:text-white cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* INQUIRIES TAB */}
        {activeTab === 'inquiries' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h2 className="font-display text-xl font-extrabold text-[#061A3A]">
              Customer Inquiries &amp; Quote Requests ({inquiries.length})
            </h2>
            {inquiries.length === 0 ? (
              <p className="text-sm text-[#0B2347]/70 py-6 text-center">
                No inquiries submitted yet.
              </p>
            ) : (
              <div className="space-y-3">
                {inquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-bold text-sm text-[#061A3A]">
                          {inq.customerName}
                        </span>
                        <span className="text-xs text-[#0B2347]/70 tabular-nums">
                          {inq.phone} · {inq.email}
                        </span>
                        <span className="text-[11px] font-bold bg-[#F3F6FA] px-2 py-0.5 rounded">
                          {inq.inquiryType}
                        </span>
                      </div>
                      <p className="text-xs text-[#0B2347]/85 line-clamp-2">{inq.message}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={inq.status}
                        onChange={async (e) => {
                          try {
                            await adminUpdateInquiryStatus(
                              inq.id,
                              e.target.value as InquiryStatus
                            );
                            setBannerMsg('Inquiry status updated.');
                          } catch (err) {
                            setBannerMsg(
                              err instanceof Error ? err.message : 'Failed to update inquiry.'
                            );
                          }
                        }}
                        className="bg-[#F3F6FA] border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-bold cursor-pointer"
                      >
                        <option value="New">New</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => setSelectedInquiryDetail(inq)}
                        className="text-xs font-bold text-[#061A3A] underline decoration-[#FFC400] decoration-2 cursor-pointer"
                      >
                        Read
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add/Edit Car Modal */}
      {carModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061A3A]/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="bg-[#061A3A] px-6 py-4 flex items-center justify-between text-white">
              <h3 className="font-display text-lg font-extrabold">
                {editingCar ? `Edit ${editingCar.name}` : 'Add New Fleet Vehicle'}
              </h3>
              <button
                type="button"
                onClick={() => setCarModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCar} className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Car Name</label>
                  <input
                    required
                    type="text"
                    value={carForm.name}
                    onChange={(e) => setCarForm({ ...carForm, name: e.target.value })}
                    placeholder="Toyota Corolla"
                    className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Brand</label>
                  <input
                    required
                    type="text"
                    value={carForm.brand}
                    onChange={(e) => setCarForm({ ...carForm, brand: e.target.value })}
                    placeholder="Toyota"
                    className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Model</label>
                  <input
                    required
                    type="text"
                    value={carForm.model}
                    onChange={(e) => setCarForm({ ...carForm, model: e.target.value })}
                    placeholder="Altis Grande 1.8"
                    className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Category</label>
                  <select
                    value={carForm.category}
                    onChange={(e) =>
                      setCarForm({ ...carForm, category: e.target.value as CarCategoryId })
                    }
                    className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-2.5 py-2 text-sm"
                  >
                    {CATEGORY_LIST.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Reg Number</label>
                  <input
                    required
                    type="text"
                    value={carForm.registrationNumber}
                    onChange={(e) =>
                      setCarForm({ ...carForm, registrationNumber: e.target.value })
                    }
                    placeholder="LEA-25-1029"
                    className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Seats</label>
                  <input
                    required
                    type="number"
                    min={2}
                    max={15}
                    value={carForm.seats}
                    onChange={(e) => setCarForm({ ...carForm, seats: Number(e.target.value) })}
                    className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Transmission</label>
                  <select
                    value={carForm.transmission}
                    onChange={(e) =>
                      setCarForm({
                        ...carForm,
                        transmission: e.target.value as 'Automatic' | 'Manual',
                      })
                    }
                    className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-2.5 py-2 text-sm"
                  >
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Fuel Type</label>
                  <select
                    value={carForm.fuelType}
                    onChange={(e) =>
                      setCarForm({
                        ...carForm,
                        fuelType: e.target.value as 'Petrol' | 'Diesel' | 'Hybrid' | 'Electric',
                      })
                    }
                    className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-2.5 py-2 text-sm"
                  >
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Electric">Electric</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Daily (PKR)</label>
                  <input
                    required
                    type="number"
                    min={1000}
                    value={carForm.dailyPricePkr}
                    onChange={(e) =>
                      setCarForm({ ...carForm, dailyPricePkr: Number(e.target.value) })
                    }
                    className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Weekly (PKR)</label>
                  <input
                    required
                    type="number"
                    min={5000}
                    value={carForm.weeklyPricePkr}
                    onChange={(e) =>
                      setCarForm({ ...carForm, weeklyPricePkr: Number(e.target.value) })
                    }
                    className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Monthly (PKR)</label>
                  <input
                    required
                    type="number"
                    min={15000}
                    value={carForm.monthlyPricePkr}
                    onChange={(e) =>
                      setCarForm({ ...carForm, monthlyPricePkr: Number(e.target.value) })
                    }
                    className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2 text-sm tabular-nums"
                  />
                </div>
              </div>

              {/* Image URL + Firebase Storage Upload */}
              <div>
                <label className="block text-xs font-bold mb-1">
                  Car Image (Upload to Firebase Storage or paste URL)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    required
                    type="text"
                    value={carForm.imageUrl}
                    onChange={(e) => setCarForm({ ...carForm, imageUrl: e.target.value })}
                    className="flex-1 bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2 text-xs"
                  />
                  <label className="inline-flex items-center justify-center gap-1.5 bg-[#061A3A] text-white text-xs font-bold px-4 py-2 rounded-lg cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5 text-[#FFC400]" />
                    <span>{uploadPct !== null ? `${uploadPct}%` : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCarImageUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={carForm.description}
                  onChange={(e) => setCarForm({ ...carForm, description: e.target.value })}
                  className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5">Available Cities</label>
                <div className="flex flex-wrap gap-2">
                  {ALL_CITIES.map((city) => {
                    const checked = carForm.locations.includes(city);
                    return (
                      <button
                        key={city}
                        type="button"
                        onClick={() =>
                          setCarForm((prev) => ({
                            ...prev,
                            locations: checked
                              ? prev.locations.filter((c) => c !== city)
                              : [...prev.locations, city],
                          }))
                        }
                        className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                          checked
                            ? 'bg-[#FFC400] text-[#07152E]'
                            : 'bg-[#F3F6FA] text-[#0B2347]'
                        }`}
                      >
                        {city}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={carForm.available}
                    onChange={(e) => setCarForm({ ...carForm, available: e.target.checked })}
                  />
                  <span>Available for Booking</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={carForm.withDriverAvailable}
                    onChange={(e) =>
                      setCarForm({ ...carForm, withDriverAvailable: e.target.checked })
                    }
                  />
                  <span>With Driver Option</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={carForm.featured}
                    onChange={(e) => setCarForm({ ...carForm, featured: e.target.checked })}
                  />
                  <span>Show on Featured Row</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCarModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-slate-300 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCar}
                  className="bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm px-6 py-2.5 rounded-full cursor-pointer"
                >
                  {savingCar ? 'Saving...' : 'Save Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Car Confirmation */}
      {deleteCarTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#061A3A]/75 p-4">
          <div className="max-w-md w-full bg-white rounded-2xl p-6 shadow-2xl">
            <h3 className="font-display text-lg font-extrabold text-[#061A3A] mb-2">
              Delete {deleteCarTarget.name}?
            </h3>
            <p className="text-sm text-[#0B2347]/80 mb-5">
              This removes the vehicle from Firestore permanently.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteCarTarget(null)}
                className="px-4 py-2 rounded-full border border-slate-300 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await adminDeleteCar(deleteCarTarget.id);
                    setBannerMsg(`${deleteCarTarget.name} deleted.`);
                  } catch (err) {
                    setBannerMsg(err instanceof Error ? err.message : 'Failed to delete vehicle.');
                  } finally {
                    setDeleteCarTarget(null);
                  }
                }}
                className="px-5 py-2 rounded-full bg-red-600 text-white text-xs font-bold cursor-pointer"
              >
                Delete Car
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Location Modal */}
      {locModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#061A3A]/75 p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-[#061A3A] px-6 py-4 flex items-center justify-between text-white">
              <h3 className="font-display text-lg font-extrabold">
                {editingLoc ? 'Edit Location' : 'Add Pickup Location'}
              </h3>
              <button
                type="button"
                onClick={() => setLocModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveLocation} className="p-6 space-y-3">
              <div>
                <label className="block text-xs font-bold mb-1">City</label>
                <input
                  required
                  type="text"
                  value={locForm.city}
                  onChange={(e) => setLocForm({ ...locForm, city: e.target.value })}
                  className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Hub / Airport Name</label>
                <input
                  required
                  type="text"
                  value={locForm.name}
                  onChange={(e) => setLocForm({ ...locForm, name: e.target.value })}
                  className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Full Address</label>
                <input
                  required
                  type="text"
                  value={locForm.address}
                  onChange={(e) => setLocForm({ ...locForm, address: e.target.value })}
                  className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Operating Hours</label>
                <input
                  required
                  type="text"
                  value={locForm.hours}
                  onChange={(e) => setLocForm({ ...locForm, hours: e.target.value })}
                  className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={locForm.active}
                  onChange={(e) => setLocForm({ ...locForm, active: e.target.checked })}
                />
                <span>Location Active for Customer Bookings</span>
              </label>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setLocModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-slate-300 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingLoc}
                  className="bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm px-5 py-2 rounded-full cursor-pointer"
                >
                  {savingLoc ? 'Saving...' : 'Save Location'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Location Confirmation */}
      {deleteLocTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#061A3A]/75 p-4">
          <div className="max-w-md w-full bg-white rounded-2xl p-6 shadow-2xl">
            <h3 className="font-display text-lg font-extrabold text-[#061A3A] mb-2">
              Delete {deleteLocTarget.city} — {deleteLocTarget.name}?
            </h3>
            <div className="flex justify-end gap-3 mt-5">
              <button
                type="button"
                onClick={() => setDeleteLocTarget(null)}
                className="px-4 py-2 rounded-full border border-slate-300 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await adminDeleteLocation(deleteLocTarget.id);
                    setBannerMsg('Location deleted.');
                  } catch (err) {
                    setBannerMsg(err instanceof Error ? err.message : 'Failed to delete location.');
                  } finally {
                    setDeleteLocTarget(null);
                  }
                }}
                className="px-5 py-2 rounded-full bg-red-600 text-white text-xs font-bold cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Customer Booking History Modal */}
      {selectedCustomerId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#061A3A]/75 p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-extrabold text-[#061A3A]">
                Customer Booking History
              </h3>
              <button
                type="button"
                onClick={() => setSelectedCustomerId(null)}
                className="p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {bookings.filter((b) => b.customerId === selectedCustomerId).length === 0 ? (
                <p className="text-sm text-[#0B2347]/70">No bookings for this customer.</p>
              ) : (
                bookings
                  .filter((b) => b.customerId === selectedCustomerId)
                  .map((b) => (
                    <div
                      key={b.id}
                      className="bg-[#F3F6FA] rounded-xl p-3 text-xs flex justify-between items-center"
                    >
                      <div>
                        <p className="font-bold text-[#061A3A]">
                          #{b.bookingRef} · {b.carName}
                        </p>
                        <p className="text-[#0B2347]/75">
                          {b.pickupDateTime.split('T')[0]} → {b.returnDateTime.split('T')[0]}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-[#D99B00]">
                          {formatCurrency(b.totalPricePkr, currency)}
                        </p>
                        <p className="font-semibold">{b.status}</p>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Booking Details Modal */}
      {selectedBookingDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#061A3A]/75 p-4">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-[#061A3A]">
                Booking #{selectedBookingDetail.bookingRef}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedBookingDetail(null)}
                className="p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-[#F3F6FA] rounded-xl p-4 space-y-2 text-xs">
              <p><strong>Customer:</strong> {selectedBookingDetail.customerName}</p>
              <p><strong>Phone:</strong> {selectedBookingDetail.customerPhone}</p>
              <p><strong>Email:</strong> {selectedBookingDetail.customerEmail}</p>
              <p><strong>Car:</strong> {selectedBookingDetail.carName}</p>
              <p><strong>Pickup:</strong> {selectedBookingDetail.pickupLocation} ({selectedBookingDetail.pickupDateTime})</p>
              <p><strong>Return:</strong> {selectedBookingDetail.dropoffLocation} ({selectedBookingDetail.returnDateTime})</p>
              <p><strong>Driver:</strong> {selectedBookingDetail.driverRequired ? 'Chauffeur Included' : 'Self-Drive'}</p>
              <p><strong>Status:</strong> {selectedBookingDetail.status} · Payment: {selectedBookingDetail.paymentStatus}</p>
              <p><strong>Total:</strong> {formatCurrency(selectedBookingDetail.totalPricePkr, currency)}</p>
            </div>
          </div>
        </div>
      )}

      {/* Inquiry Details Modal */}
      {selectedInquiryDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#061A3A]/75 p-4">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-[#061A3A]">
                Inquiry from {selectedInquiryDetail.customerName}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedInquiryDetail(null)}
                className="p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#0B2347]/75">
              {selectedInquiryDetail.phone} · {selectedInquiryDetail.email} · Type:{' '}
              {selectedInquiryDetail.inquiryType}
            </p>
            <div className="bg-[#F3F6FA] rounded-xl p-4 text-sm text-[#061A3A]">
              {selectedInquiryDetail.message}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
