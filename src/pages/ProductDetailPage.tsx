import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Bell,
  Check,
  Globe,
  Heart,
  MessageCircle,
  Ruler,
  Scissors,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useCatalog } from '../lib/commerce/useCatalog';
import { useStore } from '../store/useStore';
import {
  BRAND_WHATSAPP_DISPLAY,
  buildWhatsAppOrderUrl,
  buildWhatsAppRestockUrl,
  customStitchingMeasurementsSchema,
  formatMoney,
  getStitchingFeePkr,
  getStitchingLeadTime,
  isProductSoldOut,
} from '../lib/commerce/engine';
import type {
  CustomStitchingMeasurements,
  SizeCode,
  StitchingOption,
} from '../lib/commerce/types';
import { ProductCard } from '../components/ProductCard';
import { SizeGuideModal } from '../components/SizeGuideModal';
import { FindMyFitModal } from '../components/FindMyFitModal';
import { applyPageMetadata, generateMetadata } from '../lib/seo/metadata';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const catalog = useCatalog();
  const product = catalog.find((p) => p.slug === slug) ?? catalog[0];

  const currency = useStore((s) => s.currency);
  const wishlist = useStore((s) => s.wishlist);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const addToCart = useStore((s) => s.addToCart);
  const recentlyViewed = useStore((s) => s.recentlyViewed);
  const recordRecentlyViewed = useStore((s) => s.recordRecentlyViewed);
  const addRestockAlert = useStore((s) => s.addRestockAlert);
  const announcementDismissed = useStore((s) => s.announcementDismissed);

  const isUnstitched = product.wearType === 'unstitched';

  const [colorIdx, setColorIdx] = useState(0);
  const [stitchingOption, setStitchingOption] = useState<StitchingOption>(
    isUnstitched ? 'unstitched' : 'standard-stitched'
  );
  const [selectedSize, setSelectedSize] = useState<SizeCode>(
    isUnstitched ? 'UNSTITCHED' : 'M'
  );
  const [customMeasures, setCustomMeasures] =
    useState<CustomStitchingMeasurements>({
      unit: 'inches',
      shirtLength: '44',
      chest: '38',
      waist: '32',
      sleeveLength: '22',
      shalwarLength: '39',
      notes: '',
    });
  const [measureError, setMeasureError] = useState('');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [fitModalOpen, setFitModalOpen] = useState(false);
  const [restockContact, setRestockContact] = useState('');
  const [restockSaved, setRestockSaved] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [deepZoom, setDeepZoom] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 35 });
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    recordRecentlyViewed(product.slug);
    applyPageMetadata(
      generateMetadata({
        page: 'product',
        pathname: `/product/${product.slug}`,
        product,
      })
    );
    setColorIdx(0);
    setStitchingOption(product.wearType === 'unstitched' ? 'unstitched' : 'standard-stitched');
    const defaultSz: SizeCode =
      product.wearType === 'unstitched'
        ? 'UNSTITCHED'
        : product.sizes.find((s) => s !== 'UNSTITCHED' && (product.inventory[s] ?? 0) > 0) ?? 'M';
    setSelectedSize(defaultSz);
    setMeasureError('');
    setRestockSaved(false);
    setZoomOpen(false);
    setDeepZoom(false);
    setImgFailed(false);
  }, [product, recordRecentlyViewed]);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setZoomOpen(false);
        setDeepZoom(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomOpen]);

  const activeColor = product.colorways[colorIdx] ?? product.colorways[0];
  const primaryImage = activeColor.images[0];
  const wishlisted = wishlist.includes(product.slug);
  const soldOut = isProductSoldOut(product);

  const activeStitchingOption: StitchingOption | undefined = isUnstitched
    ? stitchingOption
    : undefined;
  const stitchingFeePkr = activeStitchingOption
    ? getStitchingFeePkr(product, activeStitchingOption)
    : 0;
  const unitPricePkr = product.pricePkr + stitchingFeePkr;
  const leadTime = activeStitchingOption
    ? getStitchingLeadTime(product, activeStitchingOption)
    : 'Dispatches within 24 hours';

  const effectiveSize: SizeCode =
    isUnstitched && stitchingOption === 'unstitched'
      ? 'UNSTITCHED'
      : selectedSize === 'UNSTITCHED'
        ? 'M'
        : selectedSize;

  const sizeStock = product.inventory[effectiveSize] ?? 0;
  const isSizeOut = !isUnstitched && sizeStock <= 0;

  const handleAddToBag = () => {
    if (soldOut || isSizeOut) return;
    if (isUnstitched && stitchingOption === 'custom-stitched') {
      const check = customStitchingMeasurementsSchema.safeParse(customMeasures);
      if (!check.success) {
        setMeasureError(check.error.issues[0]?.message ?? 'Please fill all measurements.');
        return;
      }
      setMeasureError('');
      addToCart(product, activeColor.name, effectiveSize, {
        quantity: 1,
        stitchingOption: 'custom-stitched',
        customMeasurements: check.data,
      });
      return;
    }

    addToCart(product, activeColor.name, effectiveSize, {
      quantity: 1,
      stitchingOption: activeStitchingOption,
    });
  };

  const handleRestockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (restockContact.trim().length < 5) return;
    addRestockAlert({
      productId: product.id,
      productTitle: product.title,
      size: effectiveSize,
      contact: restockContact.trim(),
      channel: restockContact.includes('@') ? 'email' : 'whatsapp',
    });
    setRestockSaved(true);
    setRestockContact('');
  };

  const recentlyViewedProducts = recentlyViewed
    .filter((viewedSlug) => viewedSlug !== product.slug)
    .map((viewedSlug) => catalog.find((p) => p.slug === viewedSlug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 4);

  const related = catalog
    .filter((p) => p.id !== product.id)
    .sort((a, b) =>
      Number(b.wearType === product.wearType) - Number(a.wearType === product.wearType)
    )
    .slice(0, 4);

  const whatsAppUrl = buildWhatsAppOrderUrl({
    product,
    colorName: activeColor.name,
    size: effectiveSize,
    currency,
    stitchingOption: activeStitchingOption,
    customMeasurements:
      isUnstitched && stitchingOption === 'custom-stitched'
        ? customMeasures
        : undefined,
  });

  const headerOffsetClass = announcementDismissed ? 'pt-[68px]' : 'pt-[100px]';

  return (
    <div className={`${headerOffsetClass} bg-white min-h-screen pb-20 lg:pb-0`}>
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10 py-8 lg:py-12">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-[0.16em] text-[#71717A] mb-8"
        >
          <Link to="/" className="hover:text-[#0F3D2E]">
            Home
          </Link>
          <span>/</span>
          <Link to="/collections" className="hover:text-[#0F3D2E]">
            Women’s Shalwar Kameez
          </Link>
          <span>/</span>
          <span className="text-[#0F3D2E] truncate">{product.title}</span>
        </nav>

        {/* Main 2-Column Product Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Sticky Editorial Photography + Embroidery Deep-Zoom Trigger */}
          <div className="lg:col-span-6 lg:sticky lg:top-[120px]">
            <div className="group bg-white border border-[#E4E4E7] overflow-hidden aspect-[3/4] relative">
              {imgFailed ? (
                <div className="w-full h-full flex flex-col items-center justify-center bg-[#FAFAF9] text-[#52525B] p-8 text-center">
                  <span className="font-serif text-[42px] text-[#0F3D2E]">BS</span>
                  <p className="mt-2 text-[12px] font-mono uppercase tracking-[0.18em]">
                    {product.pieceFabricSubtitle}
                  </p>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  data-testid="pdp-zoom-trigger"
                  aria-label={`Inspect embroidery and fabric details for ${product.title}`}
                  className="block w-full h-full cursor-zoom-in text-left"
                >
                  <img
                    src={primaryImage.src}
                    alt={primaryImage.alt}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    style={{ objectPosition: primaryImage.focalPoint ?? '50% 18%' }}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                  />
                </button>
              )}
              {product.statusTag && (
                <span className="absolute top-4 left-4 px-3 py-1 bg-[#ECF3F0] text-[#0F3D2E] border border-[#0F3D2E]/20 text-[10px] font-mono uppercase tracking-[0.16em] pointer-events-none">
                  {product.statusTag}
                </span>
              )}
              {!imgFailed && (
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  className="absolute bottom-4 right-4 h-9 px-3 bg-white/95 backdrop-blur-sm border border-[#E4E4E7] text-[#141414] hover:border-[#0F3D2E] hover:text-[#0F3D2E] transition-colors inline-flex items-center gap-1.5 text-[10.5px] font-mono uppercase tracking-[0.14em] shadow-sm cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5 text-[#0F3D2E]" />
                  Inspect Embroidery
                </button>
              )}
            </div>
            <p className="mt-3 text-[12px] text-[#71717A] font-mono">
              {product.modelInfo} · SKU {product.sku}
            </p>
          </div>

          {/* Right: Purchase & Atelier Stitching Panel */}
          <div className="lg:col-span-6 bg-white border border-[#E4E4E7] p-6 sm:p-8 lg:p-10 space-y-6">
            <div className="space-y-2 border-b border-[#E4E4E7] pb-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#0F3D2E]">
                  {product.pieceFabricSubtitle} · {product.occasion}
                </p>
                <span className="text-[10.5px] font-mono uppercase tracking-[0.14em] text-[#52525B]">
                  {product.seasonTag}
                </span>
              </div>
              <h1
                data-testid="pdp-title"
                className="font-serif text-[32px] sm:text-[40px] leading-[1.1] text-[#141414]"
              >
                {product.title}
              </h1>
              <p className="text-[14px] text-[#52525B] leading-relaxed">
                {product.subtitle}
              </p>

              <div className="pt-2 flex items-baseline gap-3">
                <span
                  data-testid="pdp-price"
                  className="font-mono text-[22px] font-medium text-[#141414] tabular-nums"
                >
                  {formatMoney(unitPricePkr, currency)}
                </span>
                {product.compareAtPkr && product.compareAtPkr > product.pricePkr && (
                  <span className="font-mono text-[14px] text-[#71717A] line-through tabular-nums">
                    {formatMoney(product.compareAtPkr, currency)}
                  </span>
                )}
                {stitchingFeePkr > 0 && (
                  <span className="text-[11.5px] font-mono text-[#0F3D2E] bg-[#ECF3F0] px-2 py-0.5">
                    Includes +{formatMoney(stitchingFeePkr, currency)} Stitching
                  </span>
                )}
              </div>
            </div>

            {/* Colorway */}
            <div className="space-y-2">
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#52525B]">
                Shade: <span className="text-[#141414] font-medium">{activeColor.name}</span>
              </p>
              <div className="flex items-center gap-2.5">
                {product.colorways.map((cw, idx) => (
                  <button
                    key={cw.name}
                    type="button"
                    onClick={() => setColorIdx(idx)}
                    className={`w-7 h-7 rounded-full border cursor-pointer ${
                      idx === colorIdx
                        ? 'border-[#0F3D2E] ring-2 ring-[#0F3D2E] ring-offset-2'
                        : 'border-[#D4D4D8]'
                    }`}
                    style={{ backgroundColor: cw.hex }}
                    aria-label={cw.name}
                  />
                ))}
              </div>
            </div>

            {/* Unstitched Atelier Stitching Selector */}
            {isUnstitched && product.stitchingConfig && (
              <div className="space-y-3 p-4 bg-[#FAFAF9] border border-[#E4E4E7]">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#0F3D2E] flex items-center gap-1.5">
                    <Scissors className="w-3.5 h-3.5" />
                    Atelier Stitching Option
                  </p>
                  <span className="text-[11px] text-[#52525B]">{leadTime}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(
                    [
                      {
                        id: 'unstitched' as StitchingOption,
                        label: 'Unstitched Fabric',
                        fee: 0,
                      },
                      {
                        id: 'standard-stitched' as StitchingOption,
                        label: 'Standard Stitched',
                        fee: product.stitchingConfig.standardFeePkr,
                      },
                      {
                        id: 'custom-stitched' as StitchingOption,
                        label: 'Custom Measurements',
                        fee: product.stitchingConfig.customFeePkr,
                      },
                    ] as const
                  ).map((opt) => {
                    const active = stitchingOption === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setStitchingOption(opt.id);
                          if (opt.id === 'unstitched') {
                            setSelectedSize('UNSTITCHED');
                          } else if (selectedSize === 'UNSTITCHED') {
                            setSelectedSize('M');
                          }
                        }}
                        className={`p-3 border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                            : 'bg-white text-[#141414] border-[#E4E4E7] hover:border-[#0F3D2E]'
                        }`}
                      >
                        <p className="text-[12px] font-medium">{opt.label}</p>
                        <p
                          className={`text-[11px] font-mono mt-0.5 ${
                            active ? 'text-[#ECF3F0]' : 'text-[#52525B]'
                          }`}
                        >
                          {opt.fee === 0 ? 'Included' : `+${formatMoney(opt.fee, currency)}`}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Custom Measurement Fields (Kameez + Shalwar) */}
                {stitchingOption === 'custom-stitched' && (
                  <div className="pt-3 border-t border-[#E4E4E7] space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-[11.5px] font-medium text-[#141414]">
                        Enter Your Personal Shalwar Kameez Measurements
                      </p>
                      <div className="inline-flex border border-[#E4E4E7] bg-white">
                        {(['inches', 'cm'] as const).map((u) => (
                          <button
                            key={u}
                            type="button"
                            onClick={() =>
                              setCustomMeasures((m) => ({ ...m, unit: u }))
                            }
                            className={`px-2.5 py-1 text-[10.5px] font-mono uppercase cursor-pointer ${
                              customMeasures.unit === u
                                ? 'bg-[#0F3D2E] text-white'
                                : 'text-[#52525B]'
                            }`}
                          >
                            {u}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {(
                        [
                          { key: 'shirtLength', label: 'Kameez Length' },
                          { key: 'chest', label: 'Chest' },
                          { key: 'waist', label: 'Waist' },
                          { key: 'sleeveLength', label: 'Sleeve Length' },
                          { key: 'shalwarLength', label: 'Shalwar Length' },
                        ] as const
                      ).map((field) => (
                        <label key={field.key} className="space-y-1 block">
                          <span className="text-[10.5px] font-mono uppercase text-[#52525B]">
                            {field.label} ({customMeasures.unit})
                          </span>
                          <input
                            type="text"
                            value={customMeasures[field.key]}
                            onChange={(e) =>
                              setCustomMeasures((m) => ({
                                ...m,
                                [field.key]: e.target.value,
                              }))
                            }
                            className="w-full h-9 px-2.5 bg-white border border-[#E4E4E7] font-mono text-[12px] text-[#141414] focus:outline-none focus:border-[#0F3D2E]"
                          />
                        </label>
                      ))}
                    </div>

                    {measureError && (
                      <p className="text-[12px] text-[#B91C1C]">{measureError}</p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Standard Size Selector (Shown for Ready-to-Wear or Stitched Unstitched) */}
            {(!isUnstitched || stitchingOption !== 'unstitched') && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#52525B]">
                    Select Size:{' '}
                    <span className="text-[#141414] font-medium">{effectiveSize}</span>
                  </p>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setFitModalOpen(true)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0F3D2E] hover:underline cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Find My Fit
                    </button>
                    <button
                      type="button"
                      onClick={() => setSizeGuideOpen(true)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#52525B] hover:text-[#141414] underline cursor-pointer"
                    >
                      <Ruler className="w-3.5 h-3.5" />
                      Size Guide
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {(['XS', 'S', 'M', 'L', 'XL'] as SizeCode[]).map((sz) => {
                    const count = product.inventory[sz] ?? 0;
                    const out = !isUnstitched && count <= 0;
                    const active = effectiveSize === sz;
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`h-11 font-mono text-[12px] border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                            : out
                              ? 'bg-[#F4F4F5] text-[#A1A1AA] border-[#E4E4E7] line-through'
                              : 'bg-white text-[#141414] border-[#E4E4E7] hover:border-[#0F3D2E]'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Primary Add to Bag / Restock Alert + Wishlist + WhatsApp */}
            {soldOut || isSizeOut ? (
              <div
                data-testid="restock-alert-panel"
                className="p-5 bg-[#FAFAF9] border border-[#0F3D2E]/30 space-y-3"
              >
                <p className="text-[12.5px] font-medium text-[#141414] flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[#0F3D2E]" />
                  Size {effectiveSize} is currently sold out — Get Instant WhatsApp Restock Alert
                </p>
                {restockSaved ? (
                  <p className="text-[12.5px] text-[#0F3D2E] flex items-center gap-1.5">
                    <Check className="w-4 h-4" /> Saved! We’ll message you the moment Size{' '}
                    {effectiveSize} restocks.
                  </p>
                ) : (
                  <form onSubmit={handleRestockSubmit} className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      required
                      value={restockContact}
                      onChange={(e) => setRestockContact(e.target.value)}
                      placeholder="WhatsApp (+971 / +92) or Email"
                      data-testid="restock-contact-input"
                      className="flex-1 h-10 px-3 bg-white border border-[#E4E4E7] text-[13px] focus:outline-none focus:border-[#0F3D2E]"
                    />
                    <button
                      type="submit"
                      className="h-10 px-4 bg-[#0F3D2E] text-white text-[11px] font-medium uppercase tracking-[0.14em] hover:bg-[#16523F] cursor-pointer"
                    >
                      Notify Me
                    </button>
                  </form>
                )}
                <a
                  href={buildWhatsAppRestockUrl({
                    product,
                    size: effectiveSize,
                    contact: restockContact.trim() || 'Via this WhatsApp chat',
                  })}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#0F3D2E] hover:underline"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Or request Size {effectiveSize} directly on WhatsApp ({BRAND_WHATSAPP_DISPLAY})
                </a>
              </div>
            ) : (
              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleAddToBag}
                  data-testid="pdp-add-to-bag"
                  className="flex-1 h-13 bg-[#0F3D2E] text-white text-[12px] font-medium uppercase tracking-[0.18em] hover:bg-[#16523F] transition-colors inline-flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add to Bag — {formatMoney(unitPricePkr, currency)}
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.slug)}
                  aria-label="Toggle wishlist"
                  className={`w-13 h-13 border flex items-center justify-center transition-colors cursor-pointer ${
                    wishlisted
                      ? 'bg-[#ECF3F0] border-[#0F3D2E] text-[#0F3D2E]'
                      : 'bg-white border-[#E4E4E7] text-[#141414] hover:border-[#0F3D2E]'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>
            )}

            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full h-11 border border-[#0F3D2E] text-[#0F3D2E] hover:bg-[#ECF3F0] transition-colors text-[11.5px] font-medium uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              Order or Customize via WhatsApp Concierge
            </a>

            {/* Delivery & Fabric Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E4E4E7] text-[12px] text-[#52525B]">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#0F3D2E] shrink-0" />
                <span>{leadTime} · COD Available in PK</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#0F3D2E] shrink-0" />
                <span>DHL Worldwide Express (UK · US · UAE · CA)</span>
              </div>
            </div>

            {/* Editorial Details & Yardage */}
            <div className="space-y-4 pt-4 border-t border-[#E4E4E7] text-[13.5px] text-[#52525B] leading-relaxed">
              <p className="text-[#141414]">{product.editorialDescription}</p>

              <div className="space-y-1.5">
                <p className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-[#0F3D2E]">
                  Suit Highlights
                </p>
                <ul className="space-y-1.5">
                  {product.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#0F3D2E] mt-1 shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {product.stitchingConfig && (
                <div
                  data-testid="unstitched-yardage-spec"
                  className="border border-[#0F3D2E]/20 bg-[#FAFAF9] overflow-hidden"
                >
                  <div className="px-4 py-2.5 bg-[#ECF3F0] border-b border-[#0F3D2E]/15 flex items-center justify-between gap-2">
                    <p className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-[#0F3D2E] font-medium">
                      Unstitched Exact Yardage &amp; Season Specs
                    </p>
                    <span className="text-[10px] font-mono uppercase text-[#0F3D2E]">
                      {product.seasonTag}
                    </span>
                  </div>
                  <dl className="divide-y divide-[#E4E4E7] text-[12.5px]">
                    <div className="px-4 py-2.5 grid grid-cols-12 gap-2">
                      <dt className="col-span-5 font-mono text-[11px] uppercase text-[#52525B]">
                        Kameez (Front/Back)
                      </dt>
                      <dd className="col-span-7 text-[#141414] font-medium">
                        {product.stitchingConfig.yardageSpecs.shirt}
                      </dd>
                    </div>
                    <div className="px-4 py-2.5 grid grid-cols-12 gap-2">
                      <dt className="col-span-5 font-mono text-[11px] uppercase text-[#52525B]">
                        Shalwar Yardage
                      </dt>
                      <dd className="col-span-7 text-[#141414] font-medium">
                        {product.stitchingConfig.yardageSpecs.shalwar}
                      </dd>
                    </div>
                    <div className="px-4 py-2.5 grid grid-cols-12 gap-2">
                      <dt className="col-span-5 font-mono text-[11px] uppercase text-[#52525B]">
                        Dupatta Yardage
                      </dt>
                      <dd className="col-span-7 text-[#141414] font-medium">
                        {product.stitchingConfig.yardageSpecs.dupatta}
                      </dd>
                    </div>
                    {product.stitchingConfig.yardageSpecs.lining && (
                      <div className="px-4 py-2.5 grid grid-cols-12 gap-2">
                        <dt className="col-span-5 font-mono text-[11px] uppercase text-[#52525B]">
                          Lining / Slip
                        </dt>
                        <dd className="col-span-7 text-[#141414] font-medium">
                          {product.stitchingConfig.yardageSpecs.lining}
                        </dd>
                      </div>
                    )}
                    <div className="px-4 py-2.5 grid grid-cols-12 gap-2">
                      <dt className="col-span-5 font-mono text-[11px] uppercase text-[#52525B]">
                        Season Suitability
                      </dt>
                      <dd className="col-span-7 text-[#0F3D2E] font-medium">
                        {product.seasonTag}
                      </dd>
                    </div>
                  </dl>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-[12.5px]">
                <div>
                  <p className="text-[10.5px] font-mono uppercase tracking-[0.16em] text-[#0F3D2E] mb-1">
                    Fabric &amp; Origin
                  </p>
                  <p>{product.composition}</p>
                  <p className="text-[#71717A] mt-0.5">{product.origin}</p>
                </div>
                <div>
                  <p className="text-[10.5px] font-mono uppercase tracking-[0.16em] text-[#0F3D2E] mb-1">
                    Care Guide
                  </p>
                  <ul className="space-y-0.5">
                    {product.careInstructions.map((c) => (
                      <li key={c}>• {c}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Product Reviews */}
            {product.reviews && product.reviews.length > 0 && (
              <div className="pt-5 border-t border-[#E4E4E7] space-y-3">
                <p className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-[#0F3D2E] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified Customer Fit Reviews
                </p>
                <div className="space-y-3">
                  {product.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-4 bg-[#FAFAF9] border border-[#E4E4E7] space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1 text-[#0F3D2E]">
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <Star key={i} className="w-3 h-3 fill-current" />
                          ))}
                        </div>
                        <span className="text-[10.5px] font-mono text-[#0F3D2E] bg-[#ECF3F0] px-2 py-0.5">
                          {rev.heightLabel} · {rev.sizeBought} · {rev.fitFeedback}
                        </span>
                      </div>
                      <p className="text-[13px] text-[#141414]">“{rev.comment}”</p>
                      <p className="text-[11.5px] text-[#71717A]">
                        {rev.author} · {rev.city}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Recently Viewed Shalwar Kameez Rail */}
        {recentlyViewedProducts.length > 0 && (
          <section
            data-testid="recently-viewed-rail"
            className="mt-16 pt-12 border-t border-[#E4E4E7]"
          >
            <div className="flex items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#0F3D2E]">
                  Continue Browsing
                </p>
                <h2 className="mt-1 font-serif text-[30px] text-[#141414]">
                  Recently Viewed Shalwar Kameez
                </h2>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recentlyViewedProducts.map((item, idx) => (
                <ProductCard key={item.id} product={item} index={idx} />
              ))}
            </div>
          </section>
        )}

        {/* Related Shalwar Kameez */}
        <section className="mt-20 pt-14 border-t border-[#E4E4E7]">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#0F3D2E]">
                You May Also Like
              </p>
              <h2 className="mt-1 font-serif text-[32px] text-[#141414]">
                More Women’s Shalwar Kameez
              </h2>
            </div>
            <Link
              to="/collections"
              className="text-[11.5px] font-medium uppercase tracking-[0.16em] text-[#0F3D2E] hover:underline"
            >
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((item, idx) => (
              <ProductCard key={item.id} product={item} index={idx} />
            ))}
          </div>
        </section>
      </div>

      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        measurements={product.measurements}
        productTitle={product.title}
      />

      <FindMyFitModal
        open={fitModalOpen}
        onClose={() => setFitModalOpen(false)}
        onSelectSize={(size) => {
          setSelectedSize(size);
          if (isUnstitched && stitchingOption === 'unstitched') {
            setStitchingOption('standard-stitched');
          }
        }}
      />

      {/* Fullscreen Fabric & Embroidery Deep-Zoom Lightbox */}
      {zoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Embroidery zoom inspection for ${product.title}`}
          data-testid="pdp-zoom-lightbox"
          className="fixed inset-0 z-50 bg-[#141414]/92 backdrop-blur-sm flex flex-col"
        >
          <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10 text-white">
            <div className="min-w-0">
              <p className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-[#ECF3F0] truncate">
                {product.pieceFabricSubtitle} · {product.composition}
              </p>
              <p className="font-serif text-[20px] leading-snug truncate">
                {product.title}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setDeepZoom((z) => !z)}
                data-testid="pdp-zoom-toggle"
                className="h-9 px-3.5 border border-white/25 text-white hover:bg-white hover:text-[#141414] transition-colors text-[11px] font-mono uppercase tracking-[0.14em] inline-flex items-center gap-1.5 cursor-pointer"
              >
                {deepZoom ? (
                  <>
                    <ZoomOut className="w-3.5 h-3.5" /> 1× Fit
                  </>
                ) : (
                  <>
                    <ZoomIn className="w-3.5 h-3.5" /> 2.2× Embroidery Zoom
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoomOpen(false);
                  setDeepZoom(false);
                }}
                aria-label="Close embroidery zoom"
                data-testid="pdp-zoom-close"
                className="w-9 h-9 border border-white/25 text-white hover:bg-white hover:text-[#141414] transition-colors inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            onClick={() => setDeepZoom((z) => !z)}
            onMouseMove={(e) => {
              if (!deepZoom) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 100;
              const y = ((e.clientY - rect.top) / rect.height) * 100;
              setZoomOrigin({ x, y });
            }}
            className={`flex-1 overflow-hidden flex items-center justify-center p-4 sm:p-8 ${
              deepZoom ? 'cursor-zoom-out' : 'cursor-zoom-in'
            }`}
          >
            <img
              src={primaryImage.src}
              alt={primaryImage.alt}
              referrerPolicy="no-referrer"
              style={
                deepZoom
                  ? {
                      transform: 'scale(2.2)',
                      transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                    }
                  : undefined
              }
              className="max-h-[82vh] max-w-full object-contain transition-transform duration-150 ease-out select-none"
            />
          </div>

          <p className="text-center pb-3 text-[11px] font-mono uppercase tracking-[0.16em] text-white/65">
            {deepZoom
              ? 'Move cursor to pan across embroidery · Click or press Esc to exit'
              : 'Click image to magnify 2.2× for fabric & embroidery inspection'}
          </p>
        </div>
      )}

      {/* Mobile Compact Sticky Add-to-Bag Bar (≤60px height, never overlaps desktop) */}
      <div
        data-testid="pdp-mobile-sticky-bar"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/97 backdrop-blur-md border-t border-[#E4E4E7] px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_-8px_24px_rgba(20,20,20,0.06)]"
      >
        <div className="min-w-0">
          <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#52525B] truncate">
            {activeColor.name} · {effectiveSize}
          </p>
          <p className="font-mono text-[15px] font-medium text-[#141414] tabular-nums">
            {formatMoney(unitPricePkr, currency)}
          </p>
        </div>
        {soldOut || isSizeOut ? (
          <a
            href={whatsAppUrl}
            target="_blank"
            rel="noreferrer"
            className="h-10 px-4 bg-[#141414] text-white text-[11px] font-medium uppercase tracking-[0.14em] inline-flex items-center gap-1.5 shrink-0"
          >
            <Bell className="w-3.5 h-3.5" />
            Restock Alert
          </a>
        ) : (
          <button
            type="button"
            onClick={handleAddToBag}
            data-testid="pdp-mobile-add-btn"
            className="h-10 px-5 bg-[#0F3D2E] text-white text-[11px] font-medium uppercase tracking-[0.16em] hover:bg-[#16523F] transition-colors inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Add to Bag
          </button>
        )}
      </div>
    </div>
  );
}
