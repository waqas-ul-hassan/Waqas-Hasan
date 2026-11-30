import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Star,
} from 'lucide-react';
import {
  ASSETS,
  BRAND_FACEBOOK_URL,
  LOOKBOOK_ENTRIES,
} from '../lib/commerce/catalog';
import { useCatalog } from '../lib/commerce/useCatalog';
import { ProductCard } from '../components/ProductCard';
import { BrandStudioReelsSection } from '../components/BrandStudioReelsSection';
import { useStore } from '../store/useStore';
import type { WearType } from '../lib/commerce/types';

interface TriptychSlide {
  id: string;
  brandTitle: string;
  headline: string;
  subline: string;
  ctaLabel: string;
  ctaTo: string;
  leftImg: string;
  leftAlt: string;
  centerImg: string;
  centerAlt: string;
  rightImg: string;
  rightAlt: string;
}

const TRIPTYCH_SLIDES: TriptychSlide[] = [
  {
    id: 'winter-classic',
    brandTitle: 'BRAND STUDIO',
    headline: 'BEYOND CLASSIC',
    subline: 'winter shalwar kameez collection',
    ctaLabel: 'Shop Collection',
    ctaTo: '/collections/winter',
    leftImg: ASSETS.sageLawnSk,
    leftAlt: 'Brand Studio sage embroidered 3-Piece Shalwar Kameez portrait',
    centerImg: ASSETS.ivoryChikankariSk,
    centerAlt: 'Brand Studio monochrome editorial Shalwar Kameez campaign portrait',
    rightImg: ASSETS.deepTealSilkSk,
    rightAlt: 'Brand Studio deep teal raw silk embroidery detail portrait',
  },
  {
    id: 'festive-edit',
    brandTitle: 'BRAND STUDIO',
    headline: 'FESTIVE EDIT',
    subline: 'eid & wedding silk shalwar kameez',
    ctaLabel: 'Explore Festive',
    ctaTo: '/collections/festive',
    leftImg: ASSETS.iceMintSilkSk,
    leftAlt: 'Brand Studio ice mint raw silk festive 3-Piece Shalwar Kameez',
    centerImg: ASSETS.pearlChiffonSk,
    centerAlt: 'Brand Studio pearl white embroidered chiffon monochrome campaign',
    rightImg: ASSETS.dustyRoseChikankariSk,
    rightAlt: 'Brand Studio dusty rose cotton chikankari Shalwar Kameez',
  },
  {
    id: 'unstitched-atelier',
    brandTitle: 'BRAND STUDIO',
    headline: 'ATELIER CRAFT',
    subline: 'unstitched 3-piece suits & custom tailoring',
    ctaLabel: 'Shop Unstitched',
    ctaTo: '/collections/unstitched',
    leftImg: ASSETS.terracottaKhaddarSk,
    leftAlt: 'Brand Studio terracotta winter khaddar unstitched 3-Piece suit',
    centerImg: ASSETS.lavenderOrganzaSk,
    centerAlt: 'Brand Studio lavender organza monochrome campaign portrait',
    rightImg: ASSETS.emeraldVelvetSk,
    rightAlt: 'Brand Studio botanical emerald velvet 3-Piece Shalwar Kameez',
  },
];

const STORY_BUBBLES = [
  {
    label: 'Unstitched Suits',
    to: '/collections/unstitched',
    image: ASSETS.lavenderOrganzaSk,
  },
  {
    label: 'Stitched Pret',
    to: '/collections/stitched',
    image: ASSETS.sageLawnSk,
  },
  {
    label: 'Festive Silk',
    to: '/collections/festive',
    image: ASSETS.deepTealSilkSk,
  },
  {
    label: 'Daily Lawn & Cambric',
    to: '/collections/daily',
    image: ASSETS.powderBlueLawnSk,
  },
  {
    label: 'Winter Collection',
    to: '/collections/winter',
    image: ASSETS.terracottaKhaddarSk,
  },
  {
    label: 'Sale Up to 50%',
    to: '/collections/sale',
    image: ASSETS.jetBlackRawSilkSk,
    isSale: true,
  },
];

const HOME_TABS: { id: 'all' | WearType; label: string }[] = [
  { id: 'all', label: 'All Suits' },
  { id: 'stitched', label: 'Ready to Wear' },
  { id: 'unstitched', label: 'Unstitched' },
  { id: 'festive-formal', label: 'Festive Silk' },
  { id: 'daily-campus', label: 'Daily & Campus' },
];

const FIT_REVIEWS = [
  {
    id: 'home-rev-1',
    name: 'Hira Salman',
    city: 'Lahore, Pakistan',
    suit: 'Zoya Sage Embroidered Lawn 3-Piece Shalwar Kameez',
    height: '5\'5"',
    size: 'Size S',
    quote:
      'The combed sage lawn drapes effortlessly in Lahore heat, and the embroidered shalwar paincha looks custom-tailored right out of the parcel.',
  },
  {
    id: 'home-rev-2',
    name: 'Amina Tariq',
    city: 'London, UK',
    suit: 'Ayla Pearl White Embroidered Chiffon 3-Piece Shalwar Kameez',
    height: '5\'6"',
    size: 'Size M',
    quote:
      'Arrived in London via DHL in five days. Wearing it for my sister’s Nikkah — crisp pearl-white embroidery and zero stiffness.',
  },
  {
    id: 'home-rev-3',
    name: 'Zoya Mansoor',
    city: 'Toronto, Canada',
    suit: 'Zarmeen Terracotta Winter Khaddar Unstitched 3-Piece Shalwar Kameez',
    height: '5\'7"',
    size: 'Custom Stitched',
    quote:
      'Used the Custom Atelier Stitching option with my kameez and shalwar measurements. Arrived pressed and ready to wear with zero alterations needed.',
  },
];

function GridColsIcon({ cols }: { cols: 2 | 3 | 4 }) {
  return (
    <span className="inline-flex items-center gap-[2px]" aria-hidden="true">
      {Array.from({ length: cols }).map((_, i) => (
        <span key={i} className="w-[3px] h-[13px] bg-current block" />
      ))}
    </span>
  );
}

export function HomePage() {
  const catalog = useCatalog();
  const setActiveLookbookId = useStore((s) => s.setActiveLookbookId);
  const recentlyViewed = useStore((s) => s.recentlyViewed);
  const announcementDismissed = useStore((s) => s.announcementDismissed);

  const [slideIdx, setSlideIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<'all' | WearType>('all');
  const [desktopCols, setDesktopCols] = useState<2 | 3 | 4>(4);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % TRIPTYCH_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const currentSlide = TRIPTYCH_SLIDES[slideIdx] ?? TRIPTYCH_SLIDES[0];

  const curatedGrid = useMemo(() => {
    const filtered =
      activeTab === 'all'
        ? catalog
        : catalog.filter((p) => p.wearType === activeTab);
    return filtered.slice(0, 8);
  }, [catalog, activeTab]);

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewed
        .map((slug) => catalog.find((p) => p.slug === slug))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 4),
    [recentlyViewed, catalog]
  );

  const headerOffsetClass = announcementDismissed ? 'pt-[68px]' : 'pt-[100px]';

  const desktopGridClass =
    desktopCols === 2
      ? 'grid grid-cols-2 gap-x-6 gap-y-10'
      : desktopCols === 3
        ? 'grid grid-cols-2 md:grid-cols-3 gap-x-5 gap-y-9'
        : 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-9';

  return (
    <div className={`${headerOffsetClass} bg-white text-[#111111]`}>
      {/* 1. Edge-to-Edge 3-Panel Editorial Triptych Campaign Hero */}
      <section aria-label="Brand Studio Campaign" className="bg-white">
        <div
          data-testid="hero-triptych"
          className="relative w-full overflow-hidden group"
        >
          {/* Desktop 3-Column Edge-to-Edge Triptych */}
          <div className="hidden md:grid md:grid-cols-3 w-full h-[540px] lg:h-[600px] bg-[#111111]">
            {/* Left Full-Bleed Color Portrait */}
            <div className="relative h-full overflow-hidden">
              <img
                src={currentSlide.leftImg}
                alt={currentSlide.leftAlt}
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-cover object-[50%_18%] transition-transform duration-700"
              />
            </div>

            {/* Center High-Contrast Monochrome Portrait with Centered Campaign Typography */}
            <div className="relative h-full overflow-hidden">
              <img
                src={currentSlide.centerImg}
                alt={currentSlide.centerAlt}
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-cover object-[50%_18%] grayscale contrast-125 brightness-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/20" />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 text-white">
                <h1 className="font-sans text-[38px] lg:text-[48px] font-bold tracking-[0.04em] leading-none uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]">
                  {currentSlide.brandTitle}
                </h1>
                <p className="mt-2 font-sans text-[20px] lg:text-[26px] font-semibold tracking-[0.14em] uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
                  {currentSlide.headline}
                </p>
                <p className="mt-2.5 text-[15px] lg:text-[17px] italic font-normal text-white/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
                  {currentSlide.subline}
                </p>
                <Link
                  to={currentSlide.ctaTo}
                  data-testid="hero-shop-cta"
                  className="mt-6 h-10 px-7 bg-white text-[#111111] text-[12px] font-semibold uppercase tracking-[0.14em] hover:bg-[#0F3D2E] hover:text-white transition-colors inline-flex items-center justify-center whitespace-nowrap"
                >
                  {currentSlide.ctaLabel}
                </Link>
              </div>
            </div>

            {/* Right Full-Bleed Color Embroidery & Dupatta Portrait */}
            <div className="relative h-full overflow-hidden">
              <img
                src={currentSlide.rightImg}
                alt={currentSlide.rightAlt}
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-cover object-[50%_18%] transition-transform duration-700"
              />
            </div>
          </div>

          {/* Mobile Single Full-Bleed Campaign Slide */}
          <div className="md:hidden relative w-full aspect-[3/4] max-h-[540px] bg-[#111111] overflow-hidden">
            <img
              src={currentSlide.leftImg}
              alt={currentSlide.leftAlt}
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover object-[50%_18%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 pb-8 text-center text-white flex flex-col items-center">
              <h1 className="font-sans text-[32px] font-bold tracking-[0.06em] leading-none uppercase">
                {currentSlide.brandTitle}
              </h1>
              <p className="mt-1.5 font-sans text-[17px] font-semibold tracking-[0.14em] uppercase">
                {currentSlide.headline}
              </p>
              <p className="mt-1.5 text-[14px] italic text-white/90">
                {currentSlide.subline}
              </p>
              <Link
                to={currentSlide.ctaTo}
                className="mt-5 h-10 px-6 bg-white text-[#111111] text-[11.5px] font-semibold uppercase tracking-[0.14em] hover:bg-[#0F3D2E] hover:text-white transition-colors inline-flex items-center justify-center"
              >
                {currentSlide.ctaLabel}
              </Link>
            </div>
          </div>

          {/* Subtle Prev / Next Slide Controls */}
          <button
            type="button"
            onClick={() =>
              setSlideIdx(
                (prev) => (prev - 1 + TRIPTYCH_SLIDES.length) % TRIPTYCH_SLIDES.length
              )
            }
            aria-label="Previous campaign slide"
            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 hover:bg-white text-[#111111] flex items-center justify-center opacity-85 md:opacity-0 md:group-hover:opacity-100 transition-opacity cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" strokeWidth={1.6} />
          </button>
          <button
            type="button"
            onClick={() =>
              setSlideIdx((prev) => (prev + 1) % TRIPTYCH_SLIDES.length)
            }
            aria-label="Next campaign slide"
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 hover:bg-white text-[#111111] flex items-center justify-center opacity-85 md:opacity-0 md:group-hover:opacity-100 transition-opacity cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" strokeWidth={1.6} />
          </button>
        </div>

        {/* Minimal Pagination Dots Directly Below Hero */}
        <div
          role="tablist"
          aria-label="Campaign slides"
          className="flex items-center justify-center gap-2 py-4 bg-white"
        >
          {TRIPTYCH_SLIDES.map((slide, idx) => {
            const active = idx === slideIdx;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`View ${slide.headline} campaign`}
                onClick={() => setSlideIdx(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  active
                    ? 'w-5 bg-[#111111]'
                    : 'w-2 bg-[#D4D4D8] hover:bg-[#71717A]'
                }`}
              />
            );
          })}
        </div>
      </section>

      {/* 2. Centered Circular Sub-Category Story Bubbles (88px Circles) */}
      <section
        aria-label="Shop by Shalwar Kameez Category"
        className="py-6 sm:py-8 bg-white border-b border-[#E5E7EB]"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="flex items-start justify-start sm:justify-center gap-5 sm:gap-8 overflow-x-auto no-scrollbar pb-1">
            {STORY_BUBBLES.map((bubble) => (
              <Link
                key={bubble.label}
                to={bubble.to}
                className="group flex flex-col items-center text-center shrink-0 w-[96px]"
              >
                <div
                  className={`w-[88px] h-[88px] rounded-full overflow-hidden border transition-all duration-300 ${
                    bubble.isSale
                      ? 'border-[#E11D48]/60 group-hover:border-[#E11D48]'
                      : 'border-[#E5E7EB] group-hover:border-[#0F3D2E]'
                  }`}
                >
                  <img
                    src={bubble.image}
                    alt={bubble.label}
                    className="w-full h-full object-cover object-[50%_18%] group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <span
                  className={`mt-2.5 text-[12px] leading-tight transition-colors ${
                    bubble.isSale
                      ? 'font-medium text-[#E11D48]'
                      : 'text-[#111111] group-hover:text-[#0F3D2E]'
                  }`}
                >
                  {bubble.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Signature Women's Shalwar Kameez Retail Grid */}
      <section
        aria-labelledby="showcase-heading"
        className="py-12 lg:py-16 bg-white"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          {/* Header + Horizontal Filter Bar + Grid View Switcher */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-7 border-b border-[#E5E7EB]">
            <div>
              <h2
                id="showcase-heading"
                className="font-sans text-[22px] sm:text-[26px] font-semibold tracking-tight text-[#111111]"
              >
                New In &amp; Signature Shalwar Kameez
              </h2>
              <p className="mt-1 text-[13px] text-[#71717A]">
                100% Pakistani Women’s Shalwar Kameez — Stitched Ready-to-Wear &amp; Unstitched 2-Piece / 3-Piece
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between md:justify-end gap-3">
              <div
                role="tablist"
                aria-label="Filter signature Shalwar Kameez"
                className="flex flex-wrap items-center gap-1.5"
              >
                {HOME_TABS.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      data-testid={`home-tab-${tab.id}`}
                      onClick={() => setActiveTab(tab.id)}
                      className={`h-9 px-3.5 rounded-md text-[12px] font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                          : 'bg-white text-[#111111] border-[#E5E7EB] hover:border-[#111111]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Desktop 2/3/4-Col Switcher */}
              <div
                role="group"
                aria-label="Desktop grid column count"
                className="hidden lg:inline-flex items-center gap-1 pl-2 border-l border-[#E5E7EB]"
              >
                {([2, 3, 4] as const).map((cols) => (
                  <button
                    key={cols}
                    type="button"
                    onClick={() => setDesktopCols(cols)}
                    aria-pressed={desktopCols === cols}
                    aria-label={`${cols} columns view`}
                    className={`w-8 h-8 rounded flex items-center justify-center transition-colors cursor-pointer ${
                      desktopCols === cols
                        ? 'text-[#111111] bg-[#F4F4F5]'
                        : 'text-[#A1A1AA] hover:text-[#111111]'
                    }`}
                  >
                    <GridColsIcon cols={cols} />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Borderless 4-Column Retail Product Cards */}
          <div className={desktopGridClass}>
            {curatedGrid.map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                priority={idx < 4}
                index={idx}
              />
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/collections"
              className="inline-flex items-center gap-2 h-11 px-8 border border-[#111111] bg-white text-[#111111] text-[12px] font-medium uppercase tracking-[0.14em] hover:bg-[#0F3D2E] hover:border-[#0F3D2E] hover:text-white transition-colors"
            >
              View All {catalog.length} Shalwar Kameez
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Brand Studio 9:16 Shoppable Reels */}
      <BrandStudioReelsSection />

      {/* 5. #StyledByBrandStudio Community Lookbook (Zero Blank Scroll-Reveal) */}
      <section
        id="lookbook"
        aria-labelledby="lookbook-heading"
        className="py-12 lg:py-16 bg-white border-t border-[#E5E7EB] scroll-mt-[110px]"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F3D2E]">
                #StyledByBrandStudio
              </p>
              <h2
                id="lookbook-heading"
                className="mt-1 font-sans text-[22px] sm:text-[26px] font-semibold tracking-tight text-[#111111]"
              >
                Worn Across Lahore, Dubai, London &amp; Toronto
              </h2>
            </div>
            <a
              href={BRAND_FACEBOOK_URL}
              target="_blank"
              rel="noreferrer"
              className="h-10 px-5 border border-[#111111] text-[#111111] hover:bg-[#0F3D2E] hover:border-[#0F3D2E] hover:text-white transition-colors text-[12px] font-medium uppercase tracking-[0.12em] inline-flex items-center gap-2 self-start md:self-auto"
            >
              Follow on Facebook
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {LOOKBOOK_ENTRIES.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => setActiveLookbookId(entry.id)}
                className="group text-left bg-white cursor-pointer"
              >
                <div className="aspect-[3/4] overflow-hidden bg-[#F4F4F5] relative">
                  <img
                    src={entry.image.src}
                    alt={entry.image.alt}
                    style={{ objectPosition: entry.image.focalPoint ?? '50% 18%' }}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <span className="absolute bottom-3 left-3 px-3 py-1 bg-white/90 text-[#111111] text-[11px] font-medium">
                    Shop Look →
                  </span>
                </div>
                <div className="pt-2.5 space-y-0.5">
                  <p className="text-[12px] font-medium text-[#0F3D2E]">{entry.handle}</p>
                  <p className="text-[13px] text-[#52525B] line-clamp-2 leading-snug">
                    {entry.caption}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Recently Viewed Rail (Only renders when shopper has viewed suits) */}
      {recentlyViewedProducts.length > 0 && (
        <section
          aria-labelledby="recently-viewed-heading"
          className="py-10 bg-white border-t border-[#E5E7EB]"
        >
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <h2
              id="recently-viewed-heading"
              className="font-sans text-[18px] font-semibold text-[#111111] mb-6"
            >
              Recently Viewed
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {recentlyViewedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Verified Client Reviews */}
      <section className="py-12 lg:py-16 bg-white border-t border-[#E5E7EB]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F3D2E]">
                Verified Fit Proof · 4.9 / 5
              </p>
              <h2 className="mt-1 font-sans text-[22px] sm:text-[26px] font-semibold tracking-tight text-[#111111]">
                Trusted Across Pakistan &amp; Worldwide
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FIT_REVIEWS.map((rev) => (
              <div
                key={rev.id}
                className="p-5 bg-white border border-[#E5E7EB] flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-0.5 text-[#0F3D2E]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="text-[14px] leading-relaxed text-[#111111]">
                    “{rev.quote}”
                  </p>
                </div>

                <div className="pt-3 border-t border-[#F4F4F5] text-[12px]">
                  <p className="font-medium text-[#111111]">
                    {rev.name} · <span className="text-[#71717A] font-normal">{rev.city}</span>
                  </p>
                  <p className="text-[#71717A] mt-0.5">
                    {rev.height} · {rev.size} · {rev.suit}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
