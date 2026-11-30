import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  collection,
  doc,
  getDocFromServer,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../../firebase-applet-config.json';
import type { OrderRecord, OrderTrackingStage } from '../commerce/types';

// ── Single Firebase App + Named Firestore Database Initialization ─────────────

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// ── Structured Firestore Error Handling (Mandatory) ───────────────────────────

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup connectivity validation (catches offline / misconfigured database early)
async function testConnection() {
  if (typeof window === 'undefined') return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

// ── Live Order Tracking Types & Helpers ───────────────────────────────────────

export interface LiveTrackingEvent {
  stage: OrderTrackingStage;
  label: string;
  note: string;
  timestampIso: string;
}

export interface LiveOrderTrackingDoc {
  orderId: string;
  ownerUid: string;
  customerFirstName: string;
  destinationCityCountry: string;
  courierLabel: string;
  trackingNumber: string;
  etaLabel: string;
  stage: OrderTrackingStage;
  statusNote: string;
  itemsSummary: string[];
  giftWrap: boolean;
  events: LiveTrackingEvent[];
  createdAtIso: string;
  updatedAtIso: string;
}

export const STAGE_LABELS: Record<OrderTrackingStage, string> = {
  1: 'Order Confirmed',
  2: 'Atelier Tailoring & Packing',
  3: 'Dispatched via Courier',
  4: 'Delivered',
};

const ORDER_ID_REGEX = /^BS-[A-Z0-9-]{6,32}$/;

function clampStr(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string' && val.length > 0) return val;
  return new Date().toISOString();
}

function mapTrackingDoc(raw: Record<string, unknown>): LiveOrderTrackingDoc {
  const rawEvents = Array.isArray(raw.events) ? raw.events : [];
  const events: LiveTrackingEvent[] = rawEvents
    .filter((e): e is Record<string, unknown> => Boolean(e && typeof e === 'object'))
    .map((e) => ({
      stage: (Number(e.stage) >= 1 && Number(e.stage) <= 4
        ? Number(e.stage)
        : 1) as OrderTrackingStage,
      label: typeof e.label === 'string' ? e.label : 'Update',
      note: typeof e.note === 'string' ? e.note : '',
      timestampIso:
        typeof e.timestampIso === 'string' ? e.timestampIso : new Date().toISOString(),
    }));

  return {
    orderId: String(raw.orderId ?? ''),
    ownerUid: String(raw.ownerUid ?? ''),
    customerFirstName: String(raw.customerFirstName ?? 'Client'),
    destinationCityCountry: String(raw.destinationCityCountry ?? ''),
    courierLabel: String(raw.courierLabel ?? ''),
    trackingNumber: String(raw.trackingNumber ?? ''),
    etaLabel: String(raw.etaLabel ?? ''),
    stage: (Number(raw.stage) >= 1 && Number(raw.stage) <= 4
      ? Number(raw.stage)
      : 1) as OrderTrackingStage,
    statusNote: String(raw.statusNote ?? ''),
    itemsSummary: Array.isArray(raw.itemsSummary)
      ? raw.itemsSummary.map((s) => String(s))
      : [],
    giftWrap: Boolean(raw.giftWrap),
    events,
    createdAtIso: toIsoString(raw.createdAt),
    updatedAtIso: toIsoString(raw.updatedAt),
  };
}

/**
 * Atomically persists BOTH private `/orders/{orderId}` (PII) and public non-PII
 * `/orderTracking/{orderId}` when a verified Firebase Google user is signed in.
 * Returns `{ synced: true }` on cloud write or `{ synced: false }` for local guest checkout.
 */
export async function createOrderWithLiveTracking(
  order: OrderRecord
): Promise<{ synced: boolean; reason?: string }> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    return {
      synced: false,
      reason: 'Guest checkout saved locally. Sign in with Google to enable cloud cross-device tracking.',
    };
  }

  const orderId = order.id.trim().toUpperCase();
  if (!ORDER_ID_REGEX.test(orderId)) {
    return { synced: false, reason: 'Invalid order identifier format.' };
  }

  const addr = order.shippingAddress;
  const hasCustomStitch = order.items.some(
    (item) => item.stitchingOption && item.stitchingOption !== 'unstitched'
  );
  const initialStage: OrderTrackingStage = hasCustomStitch ? 2 : 1;
  const initialNote = hasCustomStitch
    ? 'Order confirmed & assigned to Brand Studio Lahore Master Tailors.'
    : 'Order confirmed at Brand Studio Atelier. Preparing for quality check & dispatch.';
  const nowIso = new Date().toISOString();

  const itemsSummary = order.items
    .slice(0, 25)
    .map((item) =>
      clampStr(`${item.title} (Size ${item.size} × ${item.quantity})`, 200)
    );

  const trackingNumber = clampStr(
    order.courierCode || `BS-AWB-${orderId.replace(/^BS-/, '')}`,
    64
  );

  const privateOrderPayload = {
    orderId,
    ownerUid: user.uid,
    customerName: clampStr(`${addr.firstName} ${addr.lastName}`, 120),
    customerEmail: clampStr(addr.email, 160),
    customerPhone: clampStr(addr.phone, 40),
    shippingAddressLine: clampStr(
      addr.address2 ? `${addr.address1}, ${addr.address2}` : addr.address1,
      240
    ),
    city: clampStr(addr.city, 80),
    postalCode: clampStr(addr.postalCode, 24),
    country: clampStr(addr.country, 80),
    courierLabel: clampStr(order.shippingMethod.label, 120),
    paymentMethod: order.paymentMethod,
    currency: order.currency,
    subtotalPkr: Math.max(0, Math.round(order.subtotalPkr)),
    discountPkr: Math.max(0, Math.round(order.discountPkr)),
    shippingPkr: Math.max(0, Math.round(order.shippingPkr)),
    totalPkr: Math.max(0, Math.round(order.totalPkr)),
    itemsCount: Math.max(
      1,
      Math.min(50, order.items.reduce((sum, i) => sum + i.quantity, 0))
    ),
    stage: initialStage,
    codConfirmed: Boolean(order.codConfirmed),
    emailSent: Boolean(order.emailSent),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const publicTrackingPayload = {
    orderId,
    ownerUid: user.uid,
    customerFirstName: clampStr(addr.firstName || 'Client', 60),
    destinationCityCountry: clampStr(`${addr.city}, ${addr.country}`, 140),
    courierLabel: clampStr(order.shippingMethod.label, 120),
    trackingNumber,
    etaLabel: clampStr(
      hasCustomStitch
        ? 'Atelier Tailoring · Ships in 5–7 business days'
        : order.shippingMethod.eta,
      120
    ),
    stage: initialStage,
    statusNote: clampStr(initialNote, 240),
    itemsSummary: itemsSummary.length > 0 ? itemsSummary : ['Brand Studio Shalwar Kameez'],
    giftWrap: Boolean(order.giftWrap),
    events: [
      {
        stage: initialStage,
        label: STAGE_LABELS[initialStage],
        note: clampStr(initialNote, 240),
        timestampIso: nowIso,
      },
    ],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const batch = writeBatch(db);
  batch.set(doc(db, 'orders', orderId), privateOrderPayload);
  batch.set(doc(db, 'orderTracking', orderId), publicTrackingPayload);

  try {
    await batch.commit();
    return { synced: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
  }
}

/**
 * Real-time `onSnapshot` listener on `/orderTracking/{orderId}` for live customer tracking.
 */
export function subscribeToLiveOrderTracking(
  rawOrderId: string,
  onData: (tracking: LiveOrderTrackingDoc | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const normalized = rawOrderId.trim().toUpperCase();
  if (!ORDER_ID_REGEX.test(normalized)) {
    onData(null);
    return () => {};
  }

  const ref = doc(db, 'orderTracking', normalized);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(mapTrackingDoc(snap.data() as Record<string, unknown>));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, `orderTracking/${normalized}`);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

/**
 * Real-time `onSnapshot` listener on `/orderTracking` for verified Brand Studio Admin.
 */
export function subscribeToAdminLiveOrders(
  onData: (orders: LiveOrderTrackingDoc[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    onData([]);
    return () => {};
  }

  const q = query(collection(db, 'orderTracking'), orderBy('updatedAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) =>
        mapTrackingDoc(d.data() as Record<string, unknown>)
      );
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'orderTracking');
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

/**
 * Verified Admin live stage update: atomically updates `/orderTracking/{orderId}`
 * and appends a timestamped event so the customer's `/track-order` updates in real time.
 */
export async function updateLiveOrderStage(
  existing: LiveOrderTrackingDoc,
  patch: {
    stage: OrderTrackingStage;
    trackingNumber: string;
    etaLabel: string;
    statusNote: string;
  }
): Promise<void> {
  const orderId = existing.orderId.trim().toUpperCase();
  const nextEvents: LiveTrackingEvent[] = [
    {
      stage: patch.stage,
      label: STAGE_LABELS[patch.stage],
      note: clampStr(patch.statusNote || STAGE_LABELS[patch.stage], 240),
      timestampIso: new Date().toISOString(),
    },
    ...existing.events,
  ].slice(0, 15);

  const batch = writeBatch(db);
  batch.update(doc(db, 'orderTracking', orderId), {
    stage: patch.stage,
    trackingNumber: clampStr(patch.trackingNumber || existing.trackingNumber, 64),
    etaLabel: clampStr(patch.etaLabel || existing.etaLabel, 120),
    statusNote: clampStr(patch.statusNote || STAGE_LABELS[patch.stage], 240),
    events: nextEvents,
    updatedAt: serverTimestamp(),
  });
  batch.update(doc(db, 'orders', orderId), {
    stage: patch.stage,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orderTracking/${orderId}`);
  }
}
