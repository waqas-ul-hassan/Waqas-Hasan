import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Globe,
  MessageCircle,
  Scissors,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  ASSETS,
  BRAND_FACEBOOK_URL,
  HERO_VIDEO_PATH,
  LOOKBOOK_ENTRIES,
} from '../lib/commerce/catalog';
import { useCatalog } from '../lib/commerce/useCatalog';
import {
  BRAND_WHATSAPP_DISPLAY,
  buildWhatsAppSupportUrl,
} from '../lib/commerce/engine';
import { useVideoAvailable } from '../lib/commerce/useVideoAvailable';
import { ProductCard } from '../components/ProductCard';
import { BrandStudioReelsSection } from '../components/BrandStudioReelsSection';
import { useStore } from '../store/useStore';
import type { WearType } from '../lib/commerce/types';

const FIT_REVIEWS = [
  {
    id: 'home-rev-1',
    name: 'Hira Salman',
    city: 'Lahore, Pakistan',
    suit: 'Zoya Sage Green Embroidered Lawn 3-Piece Shalwar Kameez',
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

const HOME_TABS: { id: 'all' | WearType; label: string }[] = [
  { id: 'all', label: 'All Shalwar Kameez' },
  { id: 'stitched', label: 'Stitched (Ready-to-Wear)' },
  { id: 'unstitched', label: 'Unstitched' },
  { id: 'festive-formal', label: 'Festive & Formal' },
  { id: 'daily-campus', label: 'Daily & Campus' },
];

export function HomePage() {
  const catalog = useCatalog();
  const setActiveLookbookId = useStore((s) => s.setActiveLookbookId);
  const announcementDismissed = useStore((s) => s.announcementDismissed);
  const [activeTab, setActiveTab] = useState<'all' | WearType>('all');
  const { canPlayVideo: heroVideoReady } = useVideoAvailable(HERO_VIDEO_PATH);

  const newArrivals = useMemo(
    () => catalog.filter((p) => p.isNewArrival).slice(0, 4),
    [catalog]
  );

  const curatedGrid = useMemo(() => {
    const filtered =
      activeTab === 'all'
        ? catalog
        : catalog.filter((p) => p.wearType === activeTab);
    return filtered.slice(0, 8);
  }, [catalog, activeTab]);

  const headerOffsetClass = announcementDismissed ? 'pt-[72px]' : 'pt-[108px]';

  return (
    <div className={headerOffsetClass}>
      {/* 1. Video-Ready Sunlit Editorial Hero — Brand Studio Women's Shalwar Kameez */}
      <section
        aria-label="Brand Studio Campaign"
        className="relative overflow-hidden bg-[#FAFAF9] border-b border-[#E4E4E7]"
      >
        {/* Mobile & Tablet Clean Stacked Editorial Media (Zero Text Overlap) */}
        <div className="lg:hidden relative aspect-[4/3] sm:aspect-[16/9] w-full overflow-hidden bg-[#F4F4F5] border-b border-[#E4E4E7]">
          {heroVideoReady ? (
            <video
              src={HERO_VIDEO_PATH}
              poster={ASSETS.heroCampaign}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              className="w-full h-full object-cover object-right scale-[1.35] origin-right sm:scale-100"
            />
          ) : (
            <img
              src={ASSETS.heroCampaign}
              alt="Brand Studio Pakistani Women's Shalwar Kameez Collection"
              className="w-full h-full object-cover object-[92%_14%] scale-[1.42] origin-right sm:scale-100 sm:object-[76%_15%]"
            />
          )}
        </div>

        <div className="relative lg:min-h-[640px] flex items-center">
          {/* Desktop Full-Bleed Sunlit Editorial Video / Poster + Soft Pearl-White Left Scrim */}
          {heroVideoReady ? (
            <video
              src={HERO_VIDEO_PATH}
              poster={ASSETS.heroCampaign}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              className="hidden lg:block absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
            <img
              src={ASSETS.heroCampaign}
              alt="Brand Studio Pakistani Women's Shalwar Kameez Collection"
              className="hidden lg:block absolute inset-0 w-full h-full object-cover object-center"
            />
          )}
          <div className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#FAFAF9]/97 via-[#FAFAF9]/80 to-transparent" />

          <div className="relative z-10 mx-auto max-w-[1440px] w-full px-4 sm:px-8 lg:px-10 py-10 sm:py-14 lg:py-24">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-xl space-y-5 sm:space-y-6"
            >
              <p className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#ECF3F0] border border-[#0F3D2E]/20 text-[10.5px] font-mono uppercase tracking-[0.22em] text-[#0F3D2E]">
                Brand Studio · New Season Release
              </p>

              <h1 className="font-serif text-[40px] sm:text-[54px] lg:text-[66px] leading-[1.04] text-[#141414]">
                Modern Pakistani Women’s Shalwar Kameez.
              </h1>

              <p className="text-[14.5px] sm:text-[16px] leading-relaxed text-[#52525B] max-w-lg">
                Tailored exclusively in 3-Piece and 2-Piece Shalwar Kameez — combed
                lawn, soft cambric, cotton chikankari, winter khaddar, and hand-finished
                raw silk with optional custom atelier stitching.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/collections"
                  data-testid="hero-shop-cta"
                  className="h-12 px-7 bg-[#0F3D2E] text-white text-[11.5px] font-medium uppercase tracking-[0.18em] hover:bg-[#16523F] transition-colors inline-flex items-center gap-2.5"
                >
                  Shop Shalwar Kameez
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/collections/unstitched"
                  className="h-12 px-6 bg-white border border-[#141414] text-[#141414] text-[11.5px] font-medium uppercase tracking-[0.16em] hover:bg-[#141414] hover:text-white transition-colors inline-flex items-center gap-2"
                >
                  <Scissors className="w-3.5 h-3.5" />
                  Unstitched + Custom Stitch
                </Link>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Clean Trust & Live Contact Strip */}
        <div className="bg-white border-t border-[#E4E4E7]">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10 py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-[12px] text-[#52525B]">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#0F3D2E] shrink-0" />
              <span>100% Women’s Shalwar Kameez · Stitched &amp; Unstitched</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Scissors className="w-4 h-4 text-[#0F3D2E] shrink-0" />
              <span>Lahore Atelier Custom Tailoring Available</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Globe className="w-4 h-4 text-[#0F3D2E] shrink-0" />
              <span>Pakistan COD &amp; Tracked DHL Express (UAE · UK · US · CA)</span>
            </div>
            <div className="flex items-center gap-4">
              <a
                href={buildWhatsAppSupportUrl(
                  'Assalam-o-Alaikum Brand Studio! I would like assistance choosing a Women’s Shalwar Kameez.'
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[#0F3D2E] font-medium hover:underline"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                {BRAND_WHATSAPP_DISPLAY}
              </a>
              <a
                href={BRAND_FACEBOOK_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#52525B] hover:text-[#0F3D2E] transition-colors"
              >
                Facebook
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. New Arrivals — 4 Unique Women's Shalwar Kameez */}
      <section
        aria-labelledby="new-arrivals-heading"
        className="py-16 lg:py-22 bg-[#FAFAF9]"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#0F3D2E]">
                Just Landed
              </p>
              <h2
                id="new-arrivals-heading"
                className="mt-2 font-serif text-[34px] sm:text-[42px] leading-[1.08] text-[#141414]"
              >
                New Arrival Shalwar Kameez
              </h2>
            </div>
            <Link
              to="/collections/new-arrivals"
              className="inline-flex items-center gap-1.5 text-[11.5px] font-medium uppercase tracking-[0.16em] text-[#0F3D2E] hover:text-[#16523F]"
            >
              View All New Arrivals
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                priority={idx < 2}
                index={idx}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Brand Studio 9:16 Cinema Reels */}
      <BrandStudioReelsSection />

      {/* 4. Curated 3-Panel Shalwar Kameez Categories */}
      <section
        aria-labelledby="categories-heading"
        className="py-16 lg:py-22 bg-[#FAFAF9]"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="mb-10">
            <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#0F3D2E]">
              Curated Edits
            </p>
            <h2
              id="categories-heading"
              className="mt-2 font-serif text-[34px] sm:text-[42px] leading-[1.08] text-[#141414]"
            >
              Shop Women’s Shalwar Kameez by Edit
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'Stitched Shalwar Kameez',
                subtitle: 'Ready-to-Wear 3-Piece & 2-Piece Lawn, Cambric & Chikankari',
                to: '/collections/stitched',
                image: ASSETS.dustyRoseChikankariSk,
                tag: 'Ready to Wear',
              },
              {
                title: 'Unstitched Shalwar Kameez',
                subtitle: '3-Piece Fabric Lengths with Optional Custom Stitching · Save 10% on 2+',
                to: '/collections/unstitched',
                image: ASSETS.lavenderOrganzaSk,
                tag: 'Atelier Stitching',
              },
              {
                title: 'Festive Shalwar Kameez',
                subtitle: 'Pure Raw Silk & Embroidered Chiffon for Eid, Nikkah & Weddings',
                to: '/collections/festive',
                image: ASSETS.iceMintSilkSk,
                tag: 'Eid & Wedding',
              },
            ].map((panel) => (
              <Link
                key={panel.title}
                to={panel.to}
                className="group relative aspect-[3/4] overflow-hidden bg-white border border-[#E4E4E7] block"
              >
                <img
                  src={panel.image}
                  alt={panel.title}
                  className="h-full w-full object-cover object-[50%_18%] transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141414]/82 via-[#141414]/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7 text-white space-y-2">
                  <span className="inline-block px-2.5 py-1 bg-[#ECF3F0] text-[#0F3D2E] text-[9.5px] font-mono uppercase tracking-[0.16em]">
                    {panel.tag}
                  </span>
                  <h3 className="font-serif text-[28px] leading-tight">
                    {panel.title}
                  </h3>
                  <p className="text-[13px] text-white/85 leading-relaxed">
                    {panel.subtitle}
                  </p>
                  <span className="pt-1 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#ECF3F0]">
                    Explore Edit <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Editorial Craftsmanship & Unstitched Tailoring Showcase */}
      <section className="py-16 lg:py-22 bg-white border-y border-[#E4E4E7]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#0F3D2E]">
              Lahore Tailoring House
            </p>
            <h2 className="font-serif text-[36px] sm:text-[44px] leading-[1.08] text-[#141414]">
              Unstitched Fabric or Tailored to Your Exact Measurements.
            </h2>
            <p className="text-[15px] leading-relaxed text-[#52525B]">
              Every Unstitched 3-Piece Shalwar Kameez at Brand Studio arrives in
              generous authentic Pakistani yardage — or can be stitched to standard
              sizes or your personal kameez and shalwar measurements before
              worldwide dispatch.
            </p>
            <div className="p-4 bg-[#ECF3F0] border border-[#0F3D2E]/20 space-y-1">
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#0F3D2E] font-medium">
                Unstitched Bundle Privilege
              </p>
              <p className="text-[13.5px] text-[#141414]">
                Automatically save <strong>10% off</strong> when adding any 2 or more
                Unstitched Shalwar Kameez suits to your bag.
              </p>
            </div>
            <div className="pt-1">
              <Link
                to="/collections/unstitched"
                className="h-12 px-7 bg-[#0F3D2E] text-white text-[11.5px] font-medium uppercase tracking-[0.18em] hover:bg-[#16523F] transition-colors inline-flex items-center gap-2"
              >
                Explore Unstitched Suits
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 gap-5">
            <Link
              to="/product/noor-ivory-chikankari-unstitched-shalwar-kameez"
              className="group block border border-[#E4E4E7] bg-[#FAFAF9] overflow-hidden"
            >
              <div className="aspect-[3/4] overflow-hidden">
                <img
                  src={ASSETS.ivoryChikankariSk}
                  alt="Noor Ivory Cotton Chikankari Unstitched 3-Piece Shalwar Kameez"
                  className="w-full h-full object-cover object-[50%_18%] group-hover:scale-[1.03] transition-transform duration-700"
                />
              </div>
              <div className="p-3.5 bg-white border-t border-[#E4E4E7]">
                <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#0F3D2E]">
                  3-Piece • Cotton Chikankari
                </p>
                <p className="font-serif text-[17px] text-[#141414] mt-0.5">
                  Noor Ivory Unstitched Suit
                </p>
              </div>
            </Link>

            <Link
              to="/product/shahi-emerald-velvet-unstitched-shalwar-kameez"
              className="group block border border-[#E4E4E7] bg-[#FAFAF9] overflow-hidden mt-8"
            >
              <div className="aspect-[3/4] overflow-hidden">
                <img
                  src={ASSETS.emeraldVelvetSk}
                  alt="Shahi Botanical Emerald Velvet Unstitched 3-Piece Shalwar Kameez"
                  className="w-full h-full object-cover object-[50%_18%] group-hover:scale-[1.03] transition-transform duration-700"
                />
              </div>
              <div className="p-3.5 bg-white border-t border-[#E4E4E7]">
                <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#0F3D2E]">
                  3-Piece • Winter Velvet
                </p>
                <p className="font-serif text-[17px] text-[#141414] mt-0.5">
                  Shahi Emerald Velvet Suit
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Complete Shalwar Kameez Showcase with Quick Filter Tabs */}
      <section
        aria-labelledby="showcase-heading"
        className="py-16 lg:py-22 bg-[#FAFAF9]"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#0F3D2E]">
                Brand Studio Catalog
              </p>
              <h2
                id="showcase-heading"
                className="mt-2 font-serif text-[34px] sm:text-[42px] leading-[1.08] text-[#141414]"
              >
                Signature Women’s Shalwar Kameez
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {HOME_TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`h-9 px-4 text-[11px] font-medium uppercase tracking-[0.14em] border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                        : 'bg-white text-[#52525B] border-[#E4E4E7] hover:border-[#0F3D2E] hover:text-[#0F3D2E]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {curatedGrid.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/collections"
              className="inline-flex items-center gap-2 h-12 px-8 border border-[#141414] bg-white text-[#141414] text-[11.5px] font-medium uppercase tracking-[0.18em] hover:bg-[#0F3D2E] hover:border-[#0F3D2E] hover:text-white transition-colors"
            >
              View All {catalog.length} Women’s Shalwar Kameez
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 7. #StyledByBrandStudio Community Lookbook + Official Facebook CTA */}
      <section
        id="lookbook"
        aria-labelledby="lookbook-heading"
        className="py-16 lg:py-22 bg-white border-y border-[#E4E4E7]"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#0F3D2E]">
                #StyledByBrandStudio Community
              </p>
              <h2
                id="lookbook-heading"
                className="mt-2 font-serif text-[34px] sm:text-[42px] leading-[1.08] text-[#141414]"
              >
                Worn Across Lahore, Dubai, London &amp; Toronto
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={BRAND_FACEBOOK_URL}
                target="_blank"
                rel="noreferrer"
                className="h-10 px-5 border border-[#0F3D2E] text-[#0F3D2E] hover:bg-[#0F3D2E] hover:text-white transition-colors text-[11px] font-medium uppercase tracking-[0.16em] inline-flex items-center gap-2"
              >
                Follow Brand Studio on Facebook
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {LOOKBOOK_ENTRIES.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => setActiveLookbookId(entry.id)}
                className="group text-left bg-[#FAFAF9] border border-[#E4E4E7] hover:border-[#0F3D2E]/50 transition-colors overflow-hidden cursor-pointer"
              >
                <div className="aspect-[4/5] overflow-hidden bg-[#F4F4F5] relative">
                  <img
                    src={entry.image.src}
                    alt={entry.image.alt}
                    style={{ objectPosition: entry.image.focalPoint ?? '50% 18%' }}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <span className="absolute bottom-3 right-3 px-3 py-1.5 bg-white/95 text-[#0F3D2E] text-[10px] font-mono uppercase tracking-[0.14em] border border-[#E4E4E7]">
                    Shop Look →
                  </span>
                </div>
                <div className="p-4 bg-white space-y-1">
                  <p className="font-mono text-[11px] text-[#0F3D2E]">{entry.handle}</p>
                  <p className="text-[13px] text-[#52525B] line-clamp-2 leading-relaxed">
                    {entry.caption}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Verified Fit Proof — Customer Reviews */}
      <section className="py-16 lg:py-22 bg-[#FAFAF9]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#0F3D2E]">
                Verified Fit Proof
              </p>
              <h2 className="mt-2 font-serif text-[34px] sm:text-[42px] leading-[1.08] text-[#141414]">
                Trusted by Women Across Pakistan &amp; Abroad
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#ECF3F0] border border-[#0F3D2E]/20 text-[12px] text-[#0F3D2E]">
              <ShieldCheck className="w-4 h-4" />
              <span className="font-medium">4.9 / 5 Average Fit &amp; Fabric Rating</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FIT_REVIEWS.map((rev) => (
              <div
                key={rev.id}
                className="p-6 bg-white border border-[#E4E4E7] flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-[#0F3D2E]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="text-[14.5px] leading-relaxed text-[#141414]">
                    “{rev.quote}”
                  </p>
                </div>

                <div className="pt-4 border-t border-[#F4F4F5] space-y-1">
                  <div className="flex items-center justify-between text-[13px] font-medium text-[#141414]">
                    <span>{rev.name}</span>
                    <span className="text-[11px] font-mono text-[#0F3D2E] bg-[#ECF3F0] px-2 py-0.5">
                      {rev.height} · {rev.size}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#71717A]">{rev.city}</p>
                  <p className="text-[11.5px] text-[#52525B] pt-1">{rev.suit}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
