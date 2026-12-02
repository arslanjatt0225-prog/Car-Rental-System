import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  MapPin,
  Phone,
  Shield,
  User,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { formatCurrency } from '../data/rentalData';
import {
  cancelCustomerBooking,
  subscribeCustomerBookings,
} from '../lib/rentalService';
import { BookingDocument, CurrencyCode } from '../types/rental';

interface CustomerAccountPageProps {
  currency: CurrencyCode;
  onBackHome: () => void;
  onBrowseCars: () => void;
  onOpenAuth: () => void;
  onOpenAdmin: () => void;
}

export const CustomerAccountPage: React.FC<CustomerAccountPageProps> = ({
  currency,
  onBackHome,
  onBrowseCars,
  onOpenAuth,
  onOpenAdmin,
}) => {
  const { user, userProfile, isAdmin, updateCustomerProfile } = useAuth();
  const [bookings, setBookings] = useState<BookingDocument[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);

  const [fullName, setFullName] = useState(userProfile?.fullName || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  const [cancelTarget, setCancelTarget] = useState<BookingDocument | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  useEffect(() => {
    setFullName(userProfile?.fullName || '');
    setPhone(userProfile?.phone || '');
  }, [userProfile]);

  useEffect(() => {
    if (!user) {
      setBookings([]);
      setLoadingBookings(false);
      return;
    }
    setLoadingBookings(true);
    const unsub = subscribeCustomerBookings(user.uid, (items) => {
      setBookings(items);
      setLoadingBookings(false);
    });
    return () => unsub();
  }, [user]);

  if (!user) {
    return (
      <div className="bg-[#F3F6FA] min-h-[70vh] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm">
          <User className="w-12 h-12 text-[#E0A800] mx-auto mb-3" />
          <h1 className="font-display text-xl font-extrabold text-[#061A3A] mb-2">
            Sign In Required
          </h1>
          <p className="text-sm text-[#0B2347]/75 mb-5">
            Please sign in to view your reservation history, manage upcoming trips, and update your
            profile.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onOpenAuth}
              className="bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm px-6 py-2.5 rounded-full cursor-pointer"
            >
              Sign In / Register
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="border border-slate-300 text-[#061A3A] font-bold text-sm px-5 py-2.5 rounded-full cursor-pointer"
            >
              Back Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setProfileMsg('Full name must be at least 2 characters.');
      return;
    }
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      await updateCustomerProfile(fullName, phone);
      setProfileMsg('Profile updated successfully.');
    } catch (err) {
      setProfileMsg(err instanceof Error ? err.message : 'Unable to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    setCancelError(null);
    try {
      await cancelCustomerBooking(cancelTarget);
      setCancelTarget(null);
    } catch (err) {
      setCancelError(err instanceof Error ? err.message : 'Unable to cancel reservation.');
    } finally {
      setCancelling(false);
    }
  };

  const statusBadgeClass = (status: BookingDocument['status']) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Active':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Completed':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'Cancelled':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-amber-50 text-amber-800 border-amber-200';
    }
  };

  return (
    <div className="bg-[#F3F6FA] min-h-[75vh] pb-14">
      <div className="bg-[#061A3A] text-white py-8">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FFC400] hover:text-white mb-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </button>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
              My Bookings &amp; Account
            </h1>
            <p className="text-xs sm:text-sm text-white/75 mt-0.5">{user.email}</p>
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-2 bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm px-5 py-2.5 rounded-full cursor-pointer"
            >
              <Shield className="w-4 h-4" />
              <span>Open Admin Dashboard</span>
            </button>
          )}
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Profile Card */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/85 p-6 shadow-[0_6px_22px_rgba(6,26,58,0.06)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-extrabold text-[#061A3A]">
              Customer Profile
            </h2>
            <span className="text-xs font-bold uppercase text-[#0B2347] bg-[#F3F6FA] px-2.5 py-1 rounded">
              {userProfile?.role || 'customer'}
            </span>
          </div>

          <form onSubmit={handleProfileSave} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-[#07152E] mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#FFC400]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#07152E] mb-1">
                Phone / WhatsApp
              </label>
              <div className="flex items-center bg-[#F3F6FA] border border-slate-200 rounded-lg px-3 py-2">
                <Phone className="w-4 h-4 text-[#E0A800] mr-2 shrink-0" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+92 300 1234567"
                  className="w-full bg-transparent text-sm focus:outline-none tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#07152E] mb-1">
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={user.email || ''}
                className="w-full bg-slate-100 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-500 cursor-not-allowed"
              />
            </div>

            {profileMsg && (
              <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{profileMsg}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full bg-[#061A3A] hover:bg-[#0B2347] text-white font-bold text-sm py-2.5 rounded-full cursor-pointer disabled:opacity-60"
            >
              {savingProfile ? 'Saving...' : 'Update Profile'}
            </button>
          </form>
        </div>

        {/* Bookings List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-extrabold text-[#061A3A]">
              My Reservations ({bookings.length})
            </h2>
            <button
              type="button"
              onClick={onBrowseCars}
              className="bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-xs px-4 py-2 rounded-full cursor-pointer"
            >
              + New Booking
            </button>
          </div>

          {loadingBookings ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="bg-white rounded-2xl p-6 h-32 animate-pulse" />
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
              <CalendarCheck className="w-10 h-10 text-[#E0A800] mx-auto mb-3" />
              <h3 className="font-display text-lg font-extrabold text-[#061A3A] mb-1">
                No Bookings Yet
              </h3>
              <p className="text-sm text-[#0B2347]/75 mb-4">
                Browse our Pakistan fleet to book your first ride with instant availability lock.
              </p>
              <button
                type="button"
                onClick={onBrowseCars}
                className="bg-[#FFC400] hover:bg-[#EFB400] text-[#07152E] font-bold text-sm px-6 py-2.5 rounded-full cursor-pointer"
              >
                Explore Cars
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {bookings.map((b) => {
                const canCancel = b.status === 'Pending' || b.status === 'Confirmed';
                return (
                  <div
                    key={b.id}
                    className="bg-white rounded-2xl border border-slate-200/85 hover:border-[#FFC400]/65 p-5 shadow-[0_6px_20px_rgba(6,26,58,0.05)] hover:shadow-[0_12px_26px_rgba(6,26,58,0.09)] transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-extrabold text-[#061A3A]">
                          {b.carName}
                        </span>
                        <span className="text-xs font-bold text-[#0B2347]/65 tabular-nums">
                          #{b.bookingRef}
                        </span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded border ${statusBadgeClass(
                            b.status
                          )}`}
                        >
                          {b.status}
                        </span>
                        <span className="text-[11px] font-semibold text-[#0B2347]/75 bg-[#F3F6FA] px-2 py-0.5 rounded">
                          Payment: {b.paymentStatus}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#0B2347]/80">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#E0A800]" />
                          {b.pickupLocation} → {b.dropoffLocation}
                        </span>
                        <span className="tabular-nums">
                          {b.pickupDateTime.replace('T', ' ')} →{' '}
                          {b.returnDateTime.replace('T', ' ')} ({b.rentalDays}{' '}
                          {b.rentalDays === 1 ? 'day' : 'days'})
                        </span>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                      <span className="font-display text-lg font-extrabold text-[#D99B00] tabular-nums">
                        {formatCurrency(b.totalPricePkr, currency)}
                      </span>
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => {
                            setCancelError(null);
                            setCancelTarget(b);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:text-red-700 hover:bg-red-50 border border-red-200 px-3 py-1.5 rounded-full cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Cancel Booking</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Confirm Cancel Dialog */}
      {cancelTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061A3A]/70 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-w-md w-full bg-white rounded-2xl p-6 shadow-2xl">
            <h3 className="font-display text-lg font-extrabold text-[#061A3A] mb-2">
              Cancel Reservation #{cancelTarget.bookingRef}?
            </h3>
            <p className="text-sm text-[#0B2347]/80 mb-4">
              This will cancel your reservation for <strong>{cancelTarget.carName}</strong> and
              release the locked dates so other customers can book them.
            </p>
            {cancelError && (
              <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4">
                {cancelError}
              </p>
            )}
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={cancelling}
                onClick={() => {
                  setCancelError(null);
                  setCancelTarget(null);
                }}
                className="px-4 py-2 rounded-full border border-slate-300 text-sm font-bold text-[#061A3A] cursor-pointer"
              >
                Keep Booking
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleConfirmCancel}
                className="px-5 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-sm font-bold cursor-pointer disabled:opacity-60"
              >
                {cancelling ? 'Cancelling...' : 'Yes, Cancel Booking'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
