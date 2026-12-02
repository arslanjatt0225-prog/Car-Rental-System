import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import {
  db,
  handleFirestoreError,
  OperationType,
  storage,
} from './firebase';
import {
  BookingDocument,
  BookingStatus,
  CarDocument,
  InquiryDocument,
  InquiryStatus,
  InquiryType,
  LocationDocument,
  PaymentStatus,
  RentalMode,
  ReviewDocument,
  UserProfile,
} from '../types/rental';
import { DEFAULT_CARS, DEFAULT_LOCATIONS } from '../data/rentalData';

export const DRIVER_DAILY_FEE_PKR = 1500;

export function getDateKeysInRange(startDateStr: string, endDateStr: string): string[] {
  const startPart = startDateStr.split('T')[0];
  const endPart = endDateStr.split('T')[0];
  const start = new Date(`${startPart}T00:00:00Z`);
  const end = new Date(`${endPart}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return [];
  }
  const keys: string[] = [];
  const cursor = new Date(start);
  let guard = 0;
  while (cursor <= end && guard < 180) {
    keys.push(cursor.toISOString().split('T')[0]);
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    guard += 1;
  }
  return keys;
}

export function calculateRentalPricing(
  car: Pick<CarDocument, 'dailyPricePkr' | 'weeklyPricePkr' | 'monthlyPricePkr'>,
  pickupDateTime: string,
  returnDateTime: string,
  rentalType: RentalMode,
  driverRequired: boolean
): {
  rentalDays: number;
  baseRentalPkr: number;
  driverTotalPkr: number;
  discountLabel: string | null;
  totalPricePkr: number;
} {
  const startPart = pickupDateTime.split('T')[0];
  const endPart = returnDateTime.split('T')[0];
  const start = new Date(`${startPart}T00:00:00Z`);
  const end = new Date(`${endPart}T00:00:00Z`);
  let rentalDays = 1;
  if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime())) {
    const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    rentalDays = diff >= 1 ? diff : 1;
  }

  let baseRentalPkr = rentalDays * car.dailyPricePkr;
  let discountLabel: string | null = null;

  if (rentalDays >= 30) {
    baseRentalPkr = Math.round((car.monthlyPricePkr / 30) * rentalDays);
    discountLabel = 'Monthly Tier Applied';
  } else if (rentalDays >= 7) {
    baseRentalPkr = Math.round((car.weeklyPricePkr / 7) * rentalDays);
    discountLabel = 'Weekly Tier Applied';
  }

  if (rentalType === 'corporate') {
    baseRentalPkr = Math.round(baseRentalPkr * 0.9);
    discountLabel = 'Corporate Rate (-10%)';
  } else if (rentalType === 'long-term' && rentalDays < 7) {
    baseRentalPkr = Math.round(baseRentalPkr * 0.92);
    discountLabel = 'Long-Term Plan (-8%)';
  }

  const driverTotalPkr = driverRequired ? rentalDays * DRIVER_DAILY_FEE_PKR : 0;
  const totalPricePkr = Math.max(1, baseRentalPkr + driverTotalPkr);

  return {
    rentalDays,
    baseRentalPkr,
    driverTotalPkr,
    discountLabel,
    totalPricePkr,
  };
}

function isTransientNetworkError(err: unknown): boolean {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';
  const msg = err instanceof Error ? err.message : String(err);
  return code === 'unavailable' || msg.includes('the client is offline');
}

export function subscribeCars(
  onData: (cars: CarDocument[]) => void,
  onError?: (err: unknown) => void
) {
  const q = query(collection(db, 'cars'), orderBy('featured', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({ ...(d.data() as CarDocument), id: d.id }));
      onData(items);
    },
    (err) => {
      if (onError) onError(err);
      if (isTransientNetworkError(err)) return;
      handleFirestoreError(err, OperationType.LIST, 'cars');
    }
  );
}

export function subscribeLocations(
  onData: (locations: LocationDocument[]) => void,
  onError?: (err: unknown) => void
) {
  const q = query(collection(db, 'locations'), orderBy('city', 'asc'));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({ ...(d.data() as LocationDocument), id: d.id }));
      onData(items);
    },
    (err) => {
      if (onError) onError(err);
      if (isTransientNetworkError(err)) return;
      handleFirestoreError(err, OperationType.LIST, 'locations');
    }
  );
}

export function subscribeCarBookedDates(
  carId: string,
  onData: (bookedDates: string[]) => void
) {
  const path = `carSchedules/${carId}/dates`;
  return onSnapshot(
    collection(db, 'carSchedules', carId, 'dates'),
    (snap) => {
      onData(snap.docs.map((d) => d.id));
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export async function getCarBookedDates(carId: string): Promise<string[]> {
  const path = `carSchedules/${carId}/dates`;
  try {
    const snap = await getDocs(collection(db, 'carSchedules', carId, 'dates'));
    return snap.docs.map((d) => d.id);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

function getTimestampMs(ts: unknown): number {
  if (!ts) return 0;
  if (typeof ts === 'object' && ts !== null && 'toMillis' in ts) {
    const fn = (ts as { toMillis?: () => number }).toMillis;
    if (typeof fn === 'function') return fn.call(ts);
  }
  if (typeof ts === 'object' && ts !== null && 'seconds' in ts) {
    return Number((ts as { seconds: number }).seconds) * 1000;
  }
  return 0;
}

export function subscribeCarReviews(
  carId: string,
  onData: (reviews: ReviewDocument[]) => void
) {
  const q = query(collection(db, 'reviews'), where('carId', '==', carId));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => ({ ...(d.data() as ReviewDocument), id: d.id }))
        .sort((a, b) => getTimestampMs(b.createdAt) - getTimestampMs(a.createdAt));
      onData(items);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, 'reviews');
    }
  );
}

export function subscribeCustomerBookings(
  customerId: string,
  onData: (bookings: BookingDocument[]) => void
) {
  const q = query(collection(db, 'bookings'), where('customerId', '==', customerId));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => ({ ...(d.data() as BookingDocument), id: d.id }))
        .sort((a, b) => getTimestampMs(b.createdAt) - getTimestampMs(a.createdAt));
      onData(items);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, 'bookings');
    }
  );
}

export function subscribeAllBookings(onData: (bookings: BookingDocument[]) => void) {
  const q = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ ...(d.data() as BookingDocument), id: d.id })));
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, 'bookings');
    }
  );
}

export function subscribeAllUsers(onData: (users: UserProfile[]) => void) {
  const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ ...(d.data() as UserProfile), uid: d.id })));
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, 'users');
    }
  );
}

export function subscribeAllInquiries(onData: (inquiries: InquiryDocument[]) => void) {
  const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ ...(d.data() as InquiryDocument), id: d.id })));
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, 'inquiries');
    }
  );
}

export class AvailabilityConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AvailabilityConflictError';
  }
}

export async function createAtomicBooking(input: {
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  car: CarDocument;
  pickupLocation: string;
  dropoffLocation: string;
  pickupDateTime: string;
  returnDateTime: string;
  rentalType: RentalMode;
  driverRequired: boolean;
}): Promise<BookingDocument> {
  const dateKeys = getDateKeysInRange(input.pickupDateTime, input.returnDateTime);
  if (dateKeys.length === 0) {
    throw new AvailabilityConflictError('Return date must be on or after pickup date.');
  }

  const bookingDocRef = doc(collection(db, 'bookings'));
  const bookingId = bookingDocRef.id;
  const bookingRefCode = `CRPK-${Math.floor(100000 + Math.random() * 900000)}`;

  const pricing = calculateRentalPricing(
    input.car,
    input.pickupDateTime,
    input.returnDateTime,
    input.rentalType,
    input.driverRequired
  );

  try {
    await runTransaction(db, async (tx) => {
      const carRef = doc(db, 'cars', input.car.id);
      const carSnap = await tx.get(carRef);
      if (!carSnap.exists()) {
        throw new AvailabilityConflictError(
          'This vehicle is not yet synced to the live database. Please ask an administrator to initialize the fleet.'
        );
      }
      const carData = carSnap.data() as CarDocument;
      if (!carData.available) {
        throw new AvailabilityConflictError(
          `${carData.name} is currently unavailable for booking.`
        );
      }

      // Check every date lock atomically inside the transaction
      for (const dateKey of dateKeys) {
        const slotRef = doc(db, 'carSchedules', input.car.id, 'dates', dateKey);
        const slotSnap = await tx.get(slotRef);
        if (slotSnap.exists()) {
          throw new AvailabilityConflictError(
            `${carData.name} is already reserved on ${dateKey}. Please pick different dates or another car.`
          );
        }
      }

      const nowTs = serverTimestamp();
      tx.set(bookingDocRef, {
        id: bookingId,
        bookingRef: bookingRefCode,
        customerId: input.customerId,
        customerName: input.customerName.trim().slice(0, 100),
        customerPhone: input.customerPhone.trim().slice(0, 30),
        customerEmail: input.customerEmail.trim().slice(0, 160),
        carId: input.car.id,
        carName: carData.name,
        pickupLocation: input.pickupLocation.trim().slice(0, 160),
        dropoffLocation: input.dropoffLocation.trim().slice(0, 160),
        pickupDateTime: input.pickupDateTime,
        returnDateTime: input.returnDateTime,
        rentalDays: pricing.rentalDays,
        rentalType: input.rentalType,
        driverRequired: input.driverRequired,
        totalPricePkr: pricing.totalPricePkr,
        status: 'Pending',
        paymentStatus: 'Unpaid',
        createdAt: nowTs,
        updatedAt: nowTs,
      });

      for (const dateKey of dateKeys) {
        const slotRef = doc(db, 'carSchedules', input.car.id, 'dates', dateKey);
        tx.set(slotRef, {
          carId: input.car.id,
          date: dateKey,
          bookingId,
          customerId: input.customerId,
          createdAt: nowTs,
        });
      }
    });
  } catch (err) {
    if (err instanceof AvailabilityConflictError) {
      throw err;
    }
    handleFirestoreError(err, OperationType.WRITE, `bookings/${bookingId}`);
  }

  return {
    id: bookingId,
    bookingRef: bookingRefCode,
    customerId: input.customerId,
    customerName: input.customerName,
    customerPhone: input.customerPhone,
    customerEmail: input.customerEmail,
    carId: input.car.id,
    carName: input.car.name,
    pickupLocation: input.pickupLocation,
    dropoffLocation: input.dropoffLocation,
    pickupDateTime: input.pickupDateTime,
    returnDateTime: input.returnDateTime,
    rentalDays: pricing.rentalDays,
    rentalType: input.rentalType,
    driverRequired: input.driverRequired,
    totalPricePkr: pricing.totalPricePkr,
    status: 'Pending',
    paymentStatus: 'Unpaid',
  };
}

async function releaseBookingDateSlots(booking: BookingDocument) {
  const dateKeys = getDateKeysInRange(booking.pickupDateTime, booking.returnDateTime);
  if (dateKeys.length === 0) return;

  const batch = writeBatch(db);
  for (const dateKey of dateKeys) {
    const slotRef = doc(db, 'carSchedules', booking.carId, 'dates', dateKey);
    batch.delete(slotRef);
  }
  await batch.commit();
}

export async function cancelCustomerBooking(booking: BookingDocument): Promise<void> {
  const path = `bookings/${booking.id}`;
  try {
    await updateDoc(doc(db, 'bookings', booking.id), {
      status: 'Cancelled',
      updatedAt: serverTimestamp(),
    });
    await releaseBookingDateSlots(booking);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function adminUpdateBookingStatus(
  booking: BookingDocument,
  status: BookingStatus,
  paymentStatus: PaymentStatus
): Promise<void> {
  const path = `bookings/${booking.id}`;
  try {
    await updateDoc(doc(db, 'bookings', booking.id), {
      status,
      paymentStatus,
      updatedAt: serverTimestamp(),
    });
    if (status === 'Cancelled' || status === 'Completed') {
      await releaseBookingDateSlots(booking);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function adminSaveCar(
  carData: Omit<CarDocument, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const carRef = existingId
    ? doc(db, 'cars', existingId)
    : doc(collection(db, 'cars'));
  const carId = carRef.id;
  const path = `cars/${carId}`;

  const payload = {
    id: carId,
    name: carData.name.trim().slice(0, 100),
    brand: carData.brand.trim().slice(0, 60),
    model: carData.model.trim().slice(0, 80),
    category: carData.category,
    secondaryCategories: carData.secondaryCategories.slice(0, 6),
    registrationNumber: carData.registrationNumber.trim().slice(0, 30),
    images: carData.images.slice(0, 5),
    seats: Number(carData.seats),
    transmission: carData.transmission,
    fuelType: carData.fuelType,
    dailyPricePkr: Number(carData.dailyPricePkr),
    weeklyPricePkr: Number(carData.weeklyPricePkr),
    monthlyPricePkr: Number(carData.monthlyPricePkr),
    description: carData.description.trim().slice(0, 1200),
    available: Boolean(carData.available),
    withDriverAvailable: Boolean(carData.withDriverAvailable),
    featured: Boolean(carData.featured),
    locations: carData.locations.slice(0, 20),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(carRef, payload);
    } else {
      await setDoc(carRef, {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    return carId;
  } catch (err) {
    handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function adminDeleteCar(carId: string): Promise<void> {
  const path = `cars/${carId}`;
  try {
    await deleteDoc(doc(db, 'cars', carId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function uploadCarImageFile(
  carId: string,
  file: File,
  onProgress?: (pct: number) => void
): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageRef = ref(storage, `cars/${carId}/${Date.now()}_${safeName}`);
  const task = uploadBytesResumable(storageRef, file);

  return new Promise((resolve, reject) => {
    task.on(
      'state_changed',
      (snap) => {
        if (onProgress && snap.totalBytes > 0) {
          onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
        }
      },
      (err) => reject(err),
      async () => {
        const url = await getDownloadURL(task.snapshot.ref);
        resolve(url);
      }
    );
  });
}

export async function adminSaveLocation(
  locData: Omit<LocationDocument, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const locRef = existingId
    ? doc(db, 'locations', existingId)
    : doc(collection(db, 'locations'));
  const locId = locRef.id;
  const path = `locations/${locId}`;

  const payload = {
    id: locId,
    name: locData.name.trim().slice(0, 120),
    city: locData.city.trim().slice(0, 60),
    address: locData.address.trim().slice(0, 220),
    hours: locData.hours.trim().slice(0, 60),
    active: Boolean(locData.active),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(locRef, payload);
    } else {
      await setDoc(locRef, {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    return locId;
  } catch (err) {
    handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function adminDeleteLocation(locId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'locations', locId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `locations/${locId}`);
  }
}

export async function submitCustomerReview(input: {
  customerId: string;
  customerName: string;
  carId: string;
  rating: number;
  reviewText: string;
}): Promise<void> {
  const reviewRef = doc(collection(db, 'reviews'));
  const path = `reviews/${reviewRef.id}`;
  try {
    await setDoc(reviewRef, {
      id: reviewRef.id,
      customerId: input.customerId,
      customerName: input.customerName.trim().slice(0, 100),
      carId: input.carId,
      rating: Math.min(5, Math.max(1, Math.round(input.rating))),
      reviewText: input.reviewText.trim().slice(0, 600),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function submitCustomerInquiry(input: {
  customerName: string;
  email: string;
  phone: string;
  inquiryType: InquiryType;
  message: string;
}): Promise<void> {
  const inquiryRef = doc(collection(db, 'inquiries'));
  const path = `inquiries/${inquiryRef.id}`;
  try {
    await setDoc(inquiryRef, {
      id: inquiryRef.id,
      customerName: input.customerName.trim().slice(0, 100),
      email: (input.email || 'no-email@carrentpk.com').trim().slice(0, 160),
      phone: input.phone.trim().slice(0, 30),
      inquiryType: input.inquiryType,
      message: input.message.trim().slice(0, 1000),
      status: 'New',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function adminUpdateInquiryStatus(
  inquiryId: string,
  status: InquiryStatus
): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function seedInitialCatalogIfEmpty(): Promise<{
  carsSeeded: number;
  locationsSeeded: number;
}> {
  let carsSeeded = 0;
  let locationsSeeded = 0;

  try {
    const carsSnap = await getDocs(collection(db, 'cars'));
    if (carsSnap.empty) {
      const batch = writeBatch(db);
      for (const car of DEFAULT_CARS) {
        const refDoc = doc(db, 'cars', car.id);
        batch.set(refDoc, {
          ...car,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        carsSeeded += 1;
      }
      await batch.commit();
    }

    const locSnap = await getDocs(collection(db, 'locations'));
    if (locSnap.empty) {
      const batch = writeBatch(db);
      for (const loc of DEFAULT_LOCATIONS) {
        const refDoc = doc(db, 'locations', loc.id);
        batch.set(refDoc, {
          ...loc,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        locationsSeeded += 1;
      }
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'cars_and_locations_seed');
  }

  return { carsSeeded, locationsSeeded };
}
