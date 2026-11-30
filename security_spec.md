# Brand Studio — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **PII Split-Collection Isolation**: Full order PII (`customerEmail`, `customerPhone`, `shippingAddressLine`) lives strictly in `/orders/{orderId}` and is readable only by the authenticated owner (`ownerUid == request.auth.uid`) or verified admin (`waqashasanist@gmail.com` with `email_verified == true` or `/admins/{uid}`). Public exact-ID lookup is permitted ONLY on `/orderTracking/{orderId}` which contains zero email, phone, or street address.
2. **Atomic Creation**: Creating `/orders/{orderId}` MUST atomically create `/orderTracking/{orderId}` in the same `writeBatch` (`existsAfter(/databases/$(database)/documents/orderTracking/$(orderId))`).
3. **Immutable Audit & Ownership**: `orderId`, `ownerUid`, and `createdAt` are immutable after creation. Deletes on `/orders` and `/orderTracking` are universally denied.
4. **Verified Identity & Admin Role Enforcement**: All writes require `request.auth != null && request.auth.token.email_verified == true`. Advancing live order tracking stages (`stage`, `trackingNumber`, `etaLabel`, `statusNote`, `events`) is restricted strictly to verified admins.
5. **Terminal State Lock**: Once `stage == 4` (Delivered), customer updates to `/orders/{orderId}` are locked; only a verified admin may correct a terminal record.
6. **Temporal Integrity & Bounded Payloads**: `createdAt == request.time` on create, `updatedAt == request.time` on create & update, every string has `.size()` bounds matching `firebase-blueprint.json`, every array is strictly bounded (`itemsSummary.size() <= 25`, `events.size() <= 15`), and path IDs match `^[a-zA-Z0-9_\-]+$`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return `PERMISSION_DENIED`)
1. **Unauthenticated Order Write**: Unauthenticated client attempts `create` on `/orders/BS-20261130-ATTACK`.
2. **Unverified Email Spoof**: Authenticated user with `email: "waqashasanist@gmail.com"` and `email_verified: false` attempts `update` on `/orderTracking/BS-20261130-ABC123`.
3. **Cross-User PII Read**: Signed-in user `uid-B` attempts `get` on `/orders/BS-20261130-ABC123` owned by `uid-A`.
4. **Order Tracking Collection Scraping**: Non-admin user attempts `list` on `/orderTracking`.
5. **Identity Spoofing on Create**: Signed-in user `uid-B` attempts `create` on `/orders/BS-20261130-SPOOF` with `ownerUid: "uid-A"`.
6. **Orphaned Order Without Tracking (Atomicity Violation)**: Signed-in user creates `/orders/BS-20261130-ORPHAN` without atomically creating `/orderTracking/BS-20261130-ORPHAN`.
7. **Shadow Field Injection**: Signed-in user includes ghost field `isAdmin: true` or `discountOverride: 99999` on `/orders/{orderId}` or `/orderTracking/{orderId}`.
8. **Customer Stage Tampering**: Order owner (`uid-A`, non-admin) attempts `update` on `/orderTracking/BS-20261130-ABC123` setting `stage: 4`.
9. **Client Timestamp Forgery**: Signed-in user sends hardcoded past `createdAt` instead of `serverTimestamp()` (`request.time`).
10. **Path ID Poisoning**: Attacker attempts `create` with a 200-character or invalid-symbol document ID on `/orders/{poisonedId}`.
11. **Array Exhaustion ("Denial of Wallet")**: Attacker submits `itemsSummary` with 50 entries (> 25) or `events` with 30 entries (> 15).
12. **Self-Assigned Admin Escalation**: Regular user attempts `create` on `/admins/{theirUid}` with `{ uid, role: "admin" }`.
