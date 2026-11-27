import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Gift,
  MessageCircle,
  PackageCheck,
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

export function TrackOrderPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const storedOrders = useStore((s) => s.orders);
  const announcementDismissed = useStore((s) => s.announcementDismissed);

  const initialQuery = searchParams.get('q') ?? '';
  const [queryInput, setQueryInput] = useState(initialQuery);
  const [searchedQuery, setSearchedQuery] = useState(initialQuery);
  const [result, setResult] = useState<TrackingLookupResult | null>(() =>
    initialQuery
      ? lookupOrderTracking(initialQuery, storedOrders, SAMPLE_TRACKING_ORDERS)
      : null
  );

  useEffect(() => {
    const q = searchParams.get('q') ?? '';
    if (q) {
      setQueryInput(q);
      setSearchedQuery(q);
      setResult(lookupOrderTracking(q, storedOrders, SAMPLE_TRACKING_ORDERS));
    }
  }, [searchParams, storedOrders]);

  const runLookup = (raw: string) => {
    const cleaned = raw.trim();
    setQueryInput(cleaned);
    setSearchedQuery(cleaned);
    if (!cleaned) {
      setResult(null);
      setSearchParams({});
      return;
    }
    setSearchParams({ q: cleaned });
    setResult(lookupOrderTracking(cleaned, storedOrders, SAMPLE_TRACKING_ORDERS));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runLookup(queryInput);
  };

  const headerOffsetClass = announcementDismissed ? 'pt-[72px]' : 'pt-[108px]';

  return (
    <div className={`${headerOffsetClass} bg-[#FAFAF9] min-h-screen`}>
      <div className="mx-auto max-w-4xl px-4 sm:px-8 py-12 lg:py-16 space-y-8">
        {/* Heading */}
        <div className="bg-white border border-[#E4E4E7] p-6 sm:p-10 space-y-6">
          <div className="space-y-2">
            <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#0F3D2E]">
              Brand Studio Dispatch Concierge
            </p>
            <h1 className="font-serif text-[34px] sm:text-[44px] leading-[1.08] text-[#141414]">
              Track Your Order
            </h1>
            <p className="text-[14px] text-[#52525B] max-w-xl leading-relaxed">
              Enter your Brand Studio Order ID (e.g.{' '}
              <span className="font-mono text-[#141414]">BS-842190</span>) or the
              WhatsApp / phone number used at checkout to check live tailoring and
              courier progress across Pakistan, UAE, UK, US &amp; Canada.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row gap-3"
          >
            <label className="relative flex-1 block">
              <span className="sr-only">Order ID or Phone Number</span>
              <Search className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Order ID (BS-842190) or Phone Number"
                data-testid="track-order-input"
                className="w-full h-12 pl-10 pr-4 bg-[#FAFAF9] border border-[#E4E4E7] font-mono text-[13px] text-[#141414] placeholder:text-[#71717A] placeholder:font-sans focus:outline-none focus:border-[#0F3D2E]"
              />
            </label>
            <button
              type="submit"
              data-testid="track-order-submit"
              className="h-12 px-7 bg-[#0F3D2E] text-white text-[11.5px] font-medium uppercase tracking-[0.18em] hover:bg-[#16523F] transition-colors cursor-pointer shrink-0"
            >
              Track Dispatch
            </button>
          </form>

          {/* Sample & Recent Order Shortcuts */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[10.5px] font-mono uppercase tracking-[0.16em] text-[#71717A] mr-1">
              {storedOrders.length > 0 ? 'Your Orders & Sample IDs:' : 'Try Sample Order IDs:'}
            </span>
            {storedOrders.slice(0, 2).map((o) => (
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
                className="px-3 py-1 bg-[#FAFAF9] border border-[#E4E4E7] text-[#52525B] font-mono text-[11px] hover:border-[#0F3D2E] hover:text-[#0F3D2E] transition-colors cursor-pointer"
              >
                {sample.orderId}
              </button>
            ))}
          </div>
        </div>

        {/* Lookup Result */}
        {searchedQuery && !result && (
          <div className="bg-white border border-[#E4E4E7] p-8 text-center space-y-4">
            <p className="font-serif text-[24px] text-[#141414]">
              No dispatch found for “{searchedQuery}”
            </p>
            <p className="text-[13.5px] text-[#52525B] max-w-md mx-auto">
              Double-check your Order ID (starts with <span className="font-mono">BS-</span>)
              or contact our WhatsApp concierge directly for immediate manual tracking.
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

        {result && (
          <div
            data-testid="track-order-result"
            className="bg-white border border-[#E4E4E7] p-6 sm:p-10 space-y-8"
          >
            {/* Summary Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#E4E4E7] pb-6">
              <div className="space-y-1">
                <p className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-[#0F3D2E]">
                  Live Dispatch Record
                </p>
                <h2 className="font-serif text-[30px] text-[#141414]">
                  Order {result.orderId}
                </h2>
                <p className="text-[13px] text-[#52525B]">
                  {result.customerName} · {result.destination} · Placed {result.placedDate}
                </p>
              </div>
              <div className="sm:text-right space-y-1">
                <span className="inline-block px-3 py-1 bg-[#ECF3F0] border border-[#0F3D2E]/25 text-[#0F3D2E] text-[10.5px] font-mono uppercase tracking-[0.14em]">
                  {result.courierLabel}
                </span>
                <p className="font-mono text-[12px] text-[#141414]">
                  AWB: {result.trackingNumber}
                </p>
                <p className="text-[12px] text-[#52525B]">{result.etaLabel}</p>
              </div>
            </div>

            {/* 4-Stage Visual Progress Bar */}
            <div className="space-y-4">
              <div className="h-1.5 w-full bg-[#E4E4E7] overflow-hidden">
                <div
                  className="h-full bg-[#0F3D2E] transition-all duration-500"
                  style={{ width: `${(result.stage / 4) * 100}%` }}
                />
              </div>

              <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {STAGES.map((step) => {
                  const Icon = step.icon;
                  const completed = result.stage >= step.stage;
                  const active = result.stage === step.stage;
                  return (
                    <li
                      key={step.stage}
                      className={`p-4 border transition-colors ${
                        active
                          ? 'bg-[#ECF3F0] border-[#0F3D2E]'
                          : completed
                            ? 'bg-[#FAFAF9] border-[#0F3D2E]/35'
                            : 'bg-white border-[#E4E4E7] opacity-65'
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
                      <p className="font-serif text-[17px] text-[#141414] leading-snug">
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

            {/* Parcel Items & Gift Note */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-4 border-t border-[#E4E4E7]">
              <div className="md:col-span-7 space-y-2.5">
                <p className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-[#0F3D2E]">
                  Shalwar Kameez in This Parcel
                </p>
                <ul className="space-y-1.5 text-[13.5px] text-[#141414]">
                  {result.itemsSummary.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#0F3D2E] mt-0.5 shrink-0" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>

                {result.giftWrap && (
                  <div className="mt-3 p-3.5 bg-[#ECF3F0]/75 border border-[#0F3D2E]/20 text-[12.5px] text-[#141414] flex items-start gap-2.5">
                    <Gift className="w-4 h-4 text-[#0F3D2E] mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-[#0F3D2E]">
                        Complimentary Luxury Gift Box Included
                      </p>
                      {result.giftNote && (
                        <p className="text-[#52525B] italic mt-0.5">
                          “{result.giftNote}”
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="md:col-span-5 p-5 bg-[#FAFAF9] border border-[#E4E4E7] flex flex-col justify-between gap-4">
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
                      `Assalam-o-Alaikum Brand Studio, checking live status for Order ${result.orderId} (${result.trackingNumber}).`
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
                    className="h-10 px-4 border border-[#E4E4E7] bg-white text-[#141414] hover:border-[#0F3D2E] hover:text-[#0F3D2E] text-[11px] font-medium uppercase tracking-[0.15em] inline-flex items-center justify-center"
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
