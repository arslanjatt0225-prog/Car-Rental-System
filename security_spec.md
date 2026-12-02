# CarRent PK Security Specification

## 1. Data Invariants
1. A `User` document at `/users/{userId}` can only be created by the matching authenticated user (`request.auth.uid == userId`) with `role == 'customer'`. Users cannot assign or escalate themselves to `admin`.
2. A `Booking` document at `/bookings/{bookingId}` must reference an existing, available `Car` (`/cars/{carId}` with `available == true`), must bind `customerId == request.auth.uid`, and must start in `status == 'Pending'` and `paymentStatus == 'Unpaid'`.
3. Overlapping bookings for the same car on the same date are blocked atomically via `/carSchedules/{carId}/dates/{YYYY-MM-DD}` lock documents, which enforce `!exists` on creation and verify `existsAfter(/databases/$(database)/documents/bookings/$(incoming().bookingId))`.
4. Customers can only read or list their own bookings (`resource.data.customerId == request.auth.uid`) and can only transition `Pending` or `Confirmed` bookings to `Cancelled`. Only verified admins can confirm, activate, complete, or update `paymentStatus`.
5. Only verified administrators (`admins/{uid}` or verified primary admin email) can create, modify, or delete `/cars`, `/locations`, `/admins`, and manage `/inquiries`.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Role Self-Escalation on Sign-up**: `POST /users/{uid}` with `role: "admin"` -> Denied (`incoming().role == 'customer'`).
2. **Role Mutation on Profile Update**: `PATCH /users/{uid}` changing `role` from `"customer"` to `"admin"` -> Denied (`affectedKeys().hasOnly(['fullName', 'phone', 'updatedAt'])`).
3. **Ghost Field Shadow Injection**: `POST /bookings/{id}` with extra field `isFree: true` -> Denied (`hasOnly(...)`).
4. **Admin Email Spoof (Unverified)**: Caller token has admin email but `email_verified: false` -> Denied (`email_verified == true` check in `isAdmin()`).
5. **Booking on Behalf of Another User**: `POST /bookings/{id}` with `customerId: "victim_uid"` -> Denied (`incoming().customerId == request.auth.uid`).
6. **Payment Status Forgery**: Customer sends `POST /bookings/{id}` with `paymentStatus: "Paid"` or `status: "Confirmed"` -> Denied.
7. **Double-Booking Date Collision**: Concurrent `POST /carSchedules/{carId}/dates/2026-12-05` when doc already exists -> Denied (`allow create` only when doc doesn't exist + `allow update: if false`).
8. **Orphan Schedule Lock**: Writing `/carSchedules/{carId}/dates/2026-12-05` without a matching `/bookings/{bookingId}` in the same transaction -> Denied (`existsAfter`).
9. **Terminal State Tampering**: Customer attempts to revert a `Completed` or `Cancelled` booking back to `Pending` -> Denied.
10. **PII Cross-Customer Read**: Customer A calls `get` or `list` on `/users/{customerB}` or `/bookings/{customerB_booking}` -> Denied.
11. **Oversized ID Poisoning**: Creating `/bookings/{2000_char_id}` -> Denied (`isValidId` `<= 128` chars + regex).
12. **Client Timestamp Forgery**: Creating/updating any record with backdated `createdAt` or `updatedAt != request.time` -> Denied.
