import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Gift,
  Loader2,
  MessageCircle,
  PackageCheck,
  Radio,
  Scissors,
  Search,
  Truck,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { SAMPLE_TRACKING_ORDERS } from '../lib/commerce/catalog';
import {
  BRAND_WHATSAPP_DISPLAY,
  buildWhatsAppSupportUrl,
  lookupOrderTracking,
} from '../lib/commerce/engine';
import type { OrderTrackingStage, TrackingLookupResult } from '../lib/commerce/types';
import {
  subscribeToLiveOrderTracking,
  type LiveOrderTrackingDoc,
  type LiveTrackingEvent,
} from '../lib/firebase/firestoreOrders';

const STAGES: {
  stage: OrderTrackingStage;
  title: string;
  subtitle: string;
  icon: typeof CheckCircle2;
}[] = [
  {
    stage: 1,
    title: 'Order Confirmed',
    subtitle: 'Verified & registered at Brand Studio Lahore',
    icon: CheckCircle2,
  },
  {
    stage: 2,
    title: 'Atelier Tailoring / Packing',
    subtitle: 'Steam-pressed, quality-checked & boxed',
    icon: Scissors,
  },
  {
    stage: 3,
    title: 'Dispatched via Courier / DHL',
    subtitle: 'In transit with live tracking number',
    icon: Truck,
  },
  {
    stage: 4,
    title: 'Delivered',
    subtitle: 'Signed & received at your doorstep',
    icon: PackageCheck,
  },
];

function formatEventTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-PK', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso.slice(0, 16).replace('T', ' ');
  }
}

export function TrackOrderPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const storedOrders = useStore((s) => s.orders);
  const announcementDismissed = useStore((s) => s.announcementDismissed);

  const initialQuery = searchParams.get('q') ?? '';
  const [queryInput, setQueryInput] = useState(initialQuery);
  const [searchedQuery, setSearchedQuery] = useState(initialQuery);
  const [localResult, setLocalResult] = useState<TrackingLookupResult | null>(() =>
    initialQuery
      ? lookupOrderTracking(initialQuery, storedOrders, SAMPLE_TRACKING_ORDERS)
      : null
  );
  const [liveDoc, setLiveDoc] = useState<LiveOrderTrackingDoc | null>(null);
  const [isConnectingLive, setIsConnectingLive] = useState(false);

  // Sync with URL ?q= and local orders
  useEffect(() => {
    const q = (searchParams.get('q') ?? '').trim();
    setQueryInput(q);
    setSearchedQuery(q);
    if (!q) {
      setLocalResult(null);
      setLiveDoc(null);
      setIsConnectingLive(false);
      return;
    }
    setLocalResult(lookupOrderTracking(q, storedOrders, SAMPLE_TRACKING_ORDERS));
  }, [searchParams, storedOrders]);

  // Real-time Firestore onSnapshot listener for exact Order IDs (BS-...)
  useEffect(() => {
    const cleaned = searchedQuery.trim().toUpperCase();
    if (!cleaned || !/^BS-[A-Z0-9-]{6,32}$/.test(cleaned)) {
      setLiveDoc(null);
      setIsConnectingLive(false);
      return;
    }

    setIsConnectingLive(true);
    const unsub = subscribeToLiveOrderTracking(
      cleaned,
      (docData) => {
        setLiveDoc(docData);
        setIsConnectingLive(false);
      },
      () => {
        setLiveDoc(null);
        setIsConnectingLive(false);
      }
    );

    return () => {
      unsub();
    };
  }, [searchedQuery]);

  const runLookup = (raw: string) => {
    const cleaned = raw.trim();
    setQueryInput(cleaned);
    setSearchedQuery(cleaned);
    if (!cleaned) {
      setLocalResult(null);
      setLiveDoc(null);
      setSearchParams({});
      return;
    }
    setSearchParams({ q: cleaned });
    setLocalResult(lookupOrderTracking(cleaned, storedOrders, SAMPLE_TRACKING_ORDERS));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runLookup(queryInput);
  };

  // Prefer live Firestore snapshot when present; gracefully fall back to local / sample record
  const displayResult: (TrackingLookupResult & {
    isLiveCloud: boolean;
    statusNote?: string;
    events: LiveTrackingEvent[];
    updatedAtIso?: string;
  }) | null = liveDoc
    ? {
        orderId: liveDoc.orderId,
        customerName: liveDoc.customerFirstName,
        phone: '',
        destination: liveDoc.destinationCityCountry,
        placedDate: liveDoc.createdAtIso.slice(0, 10),
        etaLabel: liveDoc.etaLabel,
        courierLabel: liveDoc.courierLabel,
        trackingNumber: liveDoc.trackingNumber,
        stage: liveDoc.stage,
        itemsSummary: liveDoc.itemsSummary,
        giftWrap: liveDoc.giftWrap,
        isLiveCloud: true,
        statusNote: liveDoc.statusNote,
        events: liveDoc.events,
        updatedAtIso: liveDoc.updatedAtIso,
      }
    : localResult
      ? {
          ...localResult,
          isLiveCloud: false,
          statusNote:
            STAGES.find((s) => s.stage === localResult.stage)?.subtitle ??
            'Registered with Brand Studio Atelier',
          events: STAGES.filter((s) => s.stage <= localResult.stage)
            .reverse()
            .map((s) => ({
              stage: s.stage,
              label: s.title,
              note: s.subtitle,
              timestampIso: `${localResult.placedDate}T10:00:00.000Z`,
            })),
        }
      : null;

  const headerOffsetClass = announcementDismissed ? 'pt-[68px]' : 'pt-[100px]';

  return (
    <div className={`${headerOffsetClass} bg-white min-h-screen`}>
      <div className="mx-auto max-w-4xl px-4 sm:px-8 py-10 lg:py-14 space-y-8">
        {/* Heading & Live Lookup Bar */}
        <div className="bg-white border border-[#E5E7EB] p-6 sm:p-10 space-y-6">
          <div className="space-y-2">
            <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#0F3D2E] flex items-center gap-2">
              <Radio className="w-3.5 h-3.5" />
              Real-Time Live Order Tracking
            </p>
            <h1 className="font-serif text-[34px] sm:text-[42px] leading-[1.08] text-[#111111]">
              Track Your Order
            </h1>
            <p className="text-[14px] text-[#52525B] max-w-xl leading-relaxed">
              Enter your unique Brand Studio Order Number (e.g.{' '}
              <span className="font-mono text-[#111111]">BS-842190</span> or{' '}
              <span className="font-mono text-[#111111]">BS-20261130-XXXXXX</span>) or
              the phone number used at checkout for live atelier tailoring and courier
              updates.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <label className="relative flex-1 block">
              <span className="sr-only">Order ID or Phone Number</span>
              <Search className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Order Number (BS-842190) or Phone Number"
                data-testid="track-order-input"
                className="w-full h-12 pl-10 pr-4 bg-white border border-[#E5E7EB] font-mono text-[13px] text-[#111111] placeholder:text-[#71717A] placeholder:font-sans focus:outline-none focus:border-[#0F3D2E]"
              />
            </label>
            <button
              type="submit"
              data-testid="track-order-submit"
              className="h-12 px-7 bg-[#111111] text-white text-[11.5px] font-medium uppercase tracking-[0.18em] hover:bg-[#0F3D2E] transition-colors cursor-pointer shrink-0 inline-flex items-center justify-center gap-2"
            >
              {isConnectingLive && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Check Live Status
            </button>
          </form>

          {/* Sample & Recent Order Shortcuts */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[10.5px] font-mono uppercase tracking-[0.16em] text-[#71717A] mr-1">
              {storedOrders.length > 0 ? 'Your Orders & Sample IDs:' : 'Try Sample Order IDs:'}
            </span>
            {storedOrders.slice(0, 3).map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => runLookup(o.id)}
                className="px-3 py-1 bg-[#ECF3F0] border border-[#0F3D2E]/30 text-[#0F3D2E] font-mono text-[11px] hover:bg-[#0F3D2E] hover:text-white transition-colors cursor-pointer"
              >
                {o.id} (Yours)
              </button>
            ))}
            {SAMPLE_TRACKING_ORDERS.map((sample) => (
              <button
                key={sample.orderId}
                type="button"
                onClick={() => runLookup(sample.orderId)}
                className="px-3 py-1 bg-white border border-[#E5E7EB] text-[#52525B] font-mono text-[11px] hover:border-[#0F3D2E] hover:text-[#0F3D2E] transition-colors cursor-pointer"
              >
                {sample.orderId}
              </button>
            ))}
          </div>
        </div>

        {/* Loading state while checking Firestore */}
        {searchedQuery && isConnectingLive && !displayResult && (
          <div className="bg-white border border-[#E5E7EB] p-10 text-center space-y-3">
            <Loader2 className="w-6 h-6 animate-spin text-[#0F3D2E] mx-auto" />
            <p className="text-[13px] font-mono uppercase tracking-[0.14em] text-[#52525B]">
              Checking live dispatch stream for {searchedQuery}…
            </p>
          </div>
        )}

        {/* Not Found */}
        {searchedQuery && !isConnectingLive && !displayResult && (
          <div className="bg-white border border-[#E5E7EB] p-8 text-center space-y-4">
            <p className="font-serif text-[24px] text-[#111111]">
              No dispatch found for “{searchedQuery}”
            </p>
            <p className="text-[13.5px] text-[#52525B] max-w-md mx-auto">
              Double-check your unique Order Number (starts with{' '}
              <span className="font-mono text-[#111111]">BS-</span>) or message our
              WhatsApp concierge for instant manual tracking.
            </p>
            <a
              href={buildWhatsAppSupportUrl(
                `Assalam-o-Alaikum Brand Studio, please help me track my order reference: ${searchedQuery}`
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 h-11 px-6 bg-[#0F3D2E] text-white text-[11px] font-medium uppercase tracking-[0.16em] hover:bg-[#16523F]"
            >
              <MessageCircle className="w-4 h-4" />
              Message WhatsApp ({BRAND_WHATSAPP_DISPLAY})
            </a>
          </div>
        )}

        {/* Live Tracking Result */}
        {displayResult && (
          <div
            data-testid="track-order-result"
            className="bg-white border border-[#E5E7EB] p-6 sm:p-10 space-y-8"
          >
            {/* Summary Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#E5E7EB] pb-6">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-[0.16em] border ${
                      displayResult.isLiveCloud
                        ? 'bg-[#ECF3F0] border-[#0F3D2E]/30 text-[#0F3D2E]'
                        : 'bg-white border-[#E5E7EB] text-[#52525B]'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        displayResult.isLiveCloud
                          ? 'bg-[#0F3D2E] animate-pulse'
                          : 'bg-[#111111]'
                      }`}
                    />
                    {displayResult.isLiveCloud
                      ? 'Real-Time Live Cloud Sync'
                      : 'Live Dispatch Record'}
                  </span>
                  {displayResult.updatedAtIso && (
                    <span className="text-[10.5px] font-mono text-[#71717A]">
                      Updated {formatEventTime(displayResult.updatedAtIso)}
                    </span>
                  )}
                </div>
                <h2 className="font-serif text-[30px] text-[#111111]">
                  Order {displayResult.orderId}
                </h2>
                <p className="text-[13px] text-[#52525B]">
                  {displayResult.customerName} · {displayResult.destination} · Placed{' '}
                  {displayResult.placedDate}
                </p>
                {displayResult.statusNote && (
                  <p className="text-[13px] text-[#0F3D2E] font-medium pt-0.5">
                    {displayResult.statusNote}
                  </p>
                )}
              </div>
              <div className="sm:text-right space-y-1">
                <span className="inline-block px-3 py-1 bg-[#ECF3F0] border border-[#0F3D2E]/25 text-[#0F3D2E] text-[10.5px] font-mono uppercase tracking-[0.14em]">
                  {displayResult.courierLabel}
                </span>
                <p className="font-mono text-[12px] text-[#111111]">
                  AWB: {displayResult.trackingNumber}
                </p>
                <p className="text-[12px] text-[#52525B]">{displayResult.etaLabel}</p>
              </div>
            </div>

            {/* 4-Stage Visual Progress Bar */}
            <div className="space-y-4">
              <div className="h-1.5 w-full bg-[#E5E7EB] overflow-hidden">
                <div
                  className="h-full bg-[#0F3D2E] transition-all duration-500"
                  style={{ width: `${(displayResult.stage / 4) * 100}%` }}
                />
              </div>

              <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {STAGES.map((step) => {
                  const Icon = step.icon;
                  const completed = displayResult.stage >= step.stage;
                  const active = displayResult.stage === step.stage;
                  return (
                    <li
                      key={step.stage}
                      className={`p-4 border transition-colors ${
                        active
                          ? 'bg-[#ECF3F0] border-[#0F3D2E]'
                          : completed
                            ? 'bg-white border-[#0F3D2E]/40'
                            : 'bg-white border-[#E5E7EB] opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2.5">
                        <span
                          className={`w-8 h-8 flex items-center justify-center ${
                            completed
                              ? 'bg-[#0F3D2E] text-white'
                              : 'bg-[#F4F4F5] text-[#71717A]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#0F3D2E]">
                          {active ? 'Current' : completed ? 'Done' : `Step ${step.stage}`}
                        </span>
                      </div>
                      <p className="font-serif text-[17px] text-[#111111] leading-snug">
                        {step.title}
                      </p>
                      <p className="text-[12px] text-[#52525B] mt-1 leading-relaxed">
                        {step.subtitle}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Live Dispatch Event Timeline */}
            {displayResult.events.length > 0 && (
              <div className="pt-4 border-t border-[#E5E7EB] space-y-3">
                <p className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-[#0F3D2E] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  Live Dispatch Log
                </p>
                <ol className="space-y-2.5">
                  {displayResult.events.map((ev, idx) => (
                    <li
                      key={`${ev.timestampIso}-${idx}`}
                      className="flex items-start justify-between gap-4 p-3 border border-[#E5E7EB] text-[13px]"
                    >
                      <div className="space-y-0.5">
                        <p className="font-medium text-[#111111]">{ev.label}</p>
                        {ev.note && <p className="text-[12px] text-[#52525B]">{ev.note}</p>}
                      </div>
                      <span className="text-[11px] font-mono text-[#71717A] shrink-0">
                        {formatEventTime(ev.timestampIso)}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Parcel Items & Support */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-4 border-t border-[#E5E7EB]">
              <div className="md:col-span-7 space-y-2.5">
                <p className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-[#0F3D2E]">
                  Shalwar Kameez in This Parcel
                </p>
                <ul className="space-y-1.5 text-[13.5px] text-[#111111]">
                  {displayResult.itemsSummary.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#0F3D2E] mt-0.5 shrink-0" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>

                {displayResult.giftWrap && (
                  <div className="mt-3 p-3.5 bg-[#ECF3F0]/75 border border-[#0F3D2E]/20 text-[12.5px] text-[#111111] flex items-start gap-2.5">
                    <Gift className="w-4 h-4 text-[#0F3D2E] mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-[#0F3D2E]">
                        Complimentary Luxury Gift Box Included
                      </p>
                      {displayResult.giftNote && (
                        <p className="text-[#52525B] italic mt-0.5">
                          “{displayResult.giftNote}”
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="md:col-span-5 p-5 border border-[#E5E7EB] flex flex-col justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-[10.5px] font-mono uppercase tracking-[0.16em] text-[#0F3D2E]">
                    Need Delivery Assistance?
                  </p>
                  <p className="text-[13px] text-[#52525B] leading-relaxed">
                    Chat directly with our dispatch coordinator on WhatsApp for courier
                    re-scheduling or address updates.
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <a
                    href={buildWhatsAppSupportUrl(
                      `Assalam-o-Alaikum Brand Studio, checking live status for Order ${displayResult.orderId} (${displayResult.trackingNumber}).`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="h-10 px-4 bg-[#0F3D2E] text-white text-[11px] font-medium uppercase tracking-[0.15em] hover:bg-[#16523F] inline-flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp Support
                  </a>
                  <Link
                    to="/collections"
                    className="h-10 px-4 border border-[#E5E7EB] bg-white text-[#111111] hover:border-[#0F3D2E] hover:text-[#0F3D2E] text-[11px] font-medium uppercase tracking-[0.15em] inline-flex items-center justify-center"
                  >
                    Continue Shopping
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
