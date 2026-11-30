import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../store/useStore';
import { useCatalog } from '../lib/commerce/useCatalog';
import { CURRENCY_META } from '../lib/commerce/engine';
import type { CurrencyCode } from '../lib/commerce/types';
import { BrandMark } from './BrandMark';

const NAV_ITEMS = [
  {
    label: 'NEW IN',
    to: '/collections/new-arrivals',
    isNew: false,
    isSale: false,
    megaKey: null,
  },
  {
    label: 'FESTIVE EDIT',
    to: '/collections/festive',
    isNew: true,
    isSale: false,
    megaKey: 'festive',
  },
  {
    label: 'WINTER COLLECTION',
    to: '/collections/winter',
    isNew: true,
    isSale: false,
    megaKey: 'winter',
  },
  {
    label: 'READY TO WEAR',
    to: '/collections/stitched',
    isNew: false,
    isSale: false,
    megaKey: 'stitched',
  },
  {
    label: 'UNSTITCHED',
    to: '/collections/unstitched',
    isNew: false,
    isSale: false,
    megaKey: 'unstitched',
  },
  {
    label: 'SALE',
    to: '/collections/sale',
    isNew: false,
    isSale: true,
    megaKey: null,
  },
] as const;

const CURRENCIES: CurrencyCode[] = ['PKR', 'USD', 'GBP', 'AED', 'CAD'];

export function Header() {
  const location = useLocation();
  const catalog = useCatalog();
  const cart = useStore((s) => s.cart);
  const wishlist = useStore((s) => s.wishlist);
  const currency = useStore((s) => s.currency);
  const setCurrency = useStore((s) => s.setCurrency);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const setSearchOpen = useStore((s) => s.setSearchOpen);
  const announcementDismissed = useStore((s) => s.announcementDismissed);
  const dismissAnnouncement = useStore((s) => s.dismissAnnouncement);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeMega, setActiveMega] = useState<string | null>(null);

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    setMobileMenuOpen(false);
    setActiveMega(null);
  }, [location.pathname, location.search, location.hash]);

  const featuredByMega = (megaKey: string | null) => {
    if (!megaKey) return [];
    if (megaKey === 'unstitched') {
      return catalog.filter((p) => p.wearType === 'unstitched').slice(0, 2);
    }
    if (megaKey === 'festive') {
      return catalog.filter((p) => p.wearType === 'festive-formal').slice(0, 2);
    }
    if (megaKey === 'winter') {
      return catalog
        .filter(
          (p) =>
            p.seasonTag === 'Winter Heavyweight' ||
            p.fabric === 'Khaddar' ||
            p.fabric === 'Velvet' ||
            p.fabric === 'Raw Silk'
        )
        .slice(0, 2);
    }
    return catalog
      .filter((p) => p.wearType === 'stitched' || p.wearType === 'daily-campus')
      .slice(0, 2);
  };

  return (
    <header
      className="fixed top-0 inset-x-0 z-40"
      onMouseLeave={() => setActiveMega(null)}
    >
      {/* Slim Top Announcement Bar — 32px Deep Botanical Emerald */}
      {!announcementDismissed && (
        <div className="bg-[#0F3D2E] text-white">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between gap-3 text-[10.5px] tracking-[0.12em] uppercase">
            <Link
              to="/track-order"
              className="text-white/90 hover:text-white transition-colors whitespace-nowrap shrink-0 font-medium"
            >
              TRACK ORDER
            </Link>

            <p className="truncate text-center flex-1 text-white/95">
              FREE PK SHIPPING RS. 5,000+ · CODE{' '}
              <span className="font-mono font-semibold underline underline-offset-2">
                BRAND10
              </span>
            </p>

            <div className="flex items-center gap-2 shrink-0">
              <label className="inline-flex items-center">
                <span className="sr-only">Select Currency</span>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  aria-label="Select currency"
                  className="bg-transparent text-white text-[10.5px] font-mono uppercase tracking-[0.08em] focus:outline-none cursor-pointer pr-0.5"
                >
                  {CURRENCIES.map((code) => (
                    <option
                      key={code}
                      value={code}
                      className="bg-[#111111] text-white"
                    >
                      {code}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={dismissAnnouncement}
                aria-label="Dismiss announcement"
                className="text-white/75 hover:text-white transition-colors p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Single-Row 68px Sticky Pure White Retail Header */}
      <div className="bg-white border-b border-[#E5E7EB]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-4">
          {/* Mobile Menu Toggle */}
          <div className="flex items-center lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="p-2 -ml-2 text-[#111111] hover:text-[#0F3D2E] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" strokeWidth={1.5} />
              ) : (
                <Menu className="w-5 h-5" strokeWidth={1.5} />
              )}
            </button>
          </div>

          {/* Left: Brand Studio BS Wordmark */}
          <Link
            to="/"
            aria-label="Brand Studio — Women's Shalwar Kameez Home"
            className="shrink-0"
          >
            <BrandMark size="sm" />
          </Link>

          {/* Center: Clean Commercial Uppercase Retail Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 xl:gap-8 min-w-0"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  onMouseEnter={() => setActiveMega(item.megaKey)}
                  className={`relative py-2 text-[12px] xl:text-[12.5px] font-medium uppercase tracking-[0.06em] whitespace-nowrap shrink-0 transition-colors ${
                    item.isSale
                      ? 'text-[#E11D48] hover:text-[#BE123C]'
                      : isActive
                        ? 'text-[#111111] underline underline-offset-8 decoration-[1.5px] decoration-[#0F3D2E]'
                        : 'text-[#111111] hover:text-[#0F3D2E]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.isNew && (
                    <sup className="ml-0.5 text-[8.5px] font-semibold tracking-[0.04em] text-[#E11D48] -top-1.5 relative">
                      NEW
                    </sup>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Exactly 4 Minimal Thin-Stroke (1.5px) Icons — Zero Blocky Backgrounds */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search Shalwar Kameez"
              data-testid="header-search-btn"
              className="inline-flex items-center justify-center w-9 h-9 text-[#111111] hover:text-[#0F3D2E] transition-colors cursor-pointer"
            >
              <Search className="w-[19px] h-[19px]" strokeWidth={1.5} />
            </button>

            <Link
              to="/wishlist"
              aria-label={`Saved wishlist (${wishlist.length} items)`}
              className="relative inline-flex items-center justify-center w-9 h-9 text-[#111111] hover:text-[#0F3D2E] transition-colors"
            >
              <Heart className="w-[19px] h-[19px]" strokeWidth={1.5} />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-0.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#111111] text-white text-[9px] font-medium tabular-nums flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link
              to="/track-order"
              aria-label="Track Order & Account"
              title="Track Order"
              className="inline-flex items-center justify-center w-9 h-9 text-[#111111] hover:text-[#0F3D2E] transition-colors"
            >
              <User className="w-[19px] h-[19px]" strokeWidth={1.5} />
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              data-testid="header-bag-btn"
              aria-label={`Open shopping bag (${itemCount} items)`}
              className="relative inline-flex items-center justify-center w-9 h-9 text-[#111111] hover:text-[#0F3D2E] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-[19px] h-[19px]" strokeWidth={1.5} />
              <span
                data-testid="header-bag-count"
                className="absolute top-1 right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#0F3D2E] text-white text-[9.5px] font-medium tabular-nums flex items-center justify-center"
              >
                {itemCount}
              </span>
            </button>
          </div>
        </div>

        {/* Clean Pure-White Editorial Mega Menu */}
        <AnimatePresence>
          {activeMega && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="hidden lg:block border-t border-[#E5E7EB] bg-white shadow-[0_14px_32px_rgba(17,17,17,0.06)]"
            >
              <div className="mx-auto max-w-[1440px] px-8 py-8 grid grid-cols-12 gap-8">
                <div className="col-span-3 space-y-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111111]">
                    Shop by Silhouette
                  </p>
                  <ul className="space-y-2.5 text-[13px] text-[#52525B]">
                    <li>
                      <Link to="/collections" className="hover:text-[#0F3D2E] transition-colors">
                        All Women’s Shalwar Kameez
                      </Link>
                    </li>
                    <li>
                      <Link to="/collections/stitched" className="hover:text-[#0F3D2E] transition-colors">
                        Ready to Wear (Stitched)
                      </Link>
                    </li>
                    <li>
                      <Link to="/collections/unstitched" className="hover:text-[#0F3D2E] transition-colors">
                        Unstitched 3-Piece Suits
                      </Link>
                    </li>
                    <li>
                      <Link to="/collections/winter" className="hover:text-[#0F3D2E] transition-colors">
                        Winter Collection
                      </Link>
                    </li>
                    <li>
                      <Link to="/collections/festive" className="hover:text-[#0F3D2E] transition-colors">
                        Festive &amp; Wedding Edit
                      </Link>
                    </li>
                    <li>
                      <Link to="/collections/sale" className="text-[#E11D48] hover:underline">
                        Sale — Up to 50% Off
                      </Link>
                    </li>
                  </ul>
                </div>

                <div className="col-span-3 space-y-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111111]">
                    Shop by Fabric
                  </p>
                  <ul className="space-y-2.5 text-[13px] text-[#52525B]">
                    {['Lawn', 'Cambric', 'Cotton Chikankari', 'Khaddar', 'Raw Silk', 'Chiffon', 'Organza', 'Velvet'].map(
                      (fab) => (
                        <li key={fab}>
                          <Link
                            to={`/collections?fabric=${encodeURIComponent(fab)}`}
                            className="hover:text-[#0F3D2E] transition-colors"
                          >
                            {fab}
                          </Link>
                        </li>
                      )
                    )}
                  </ul>
                </div>

                <div className="col-span-6 grid grid-cols-2 gap-5">
                  {featuredByMega(activeMega).map((prod) => (
                    <Link
                      key={prod.id}
                      to={`/product/${prod.slug}`}
                      className="group flex gap-4 p-3 border border-[#E5E7EB] bg-white hover:border-[#111111] transition-colors"
                    >
                      <div className="w-20 aspect-[3/4] shrink-0 overflow-hidden bg-[#F4F4F5]">
                        <img
                          src={prod.colorways[0].images[0].src}
                          alt={prod.title}
                          style={{ objectPosition: prod.colorways[0].images[0].focalPoint ?? '50% 18%' }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="flex flex-col justify-between py-0.5 min-w-0">
                        <div>
                          <span className="text-[11px] text-[#71717A]">
                            {prod.pieceFabricSubtitle}
                          </span>
                          <p className="mt-1 text-[14px] font-medium leading-snug text-[#111111] group-hover:text-[#0F3D2E] transition-colors line-clamp-2">
                            {prod.title}
                          </p>
                        </div>
                        <span className="text-[11px] uppercase tracking-[0.12em] text-[#0F3D2E] font-medium">
                          View Suit →
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden bg-white border-b border-[#E5E7EB] shadow-xl max-h-[82vh] overflow-y-auto"
          >
            <div className="px-5 py-6 space-y-5">
              <div className="space-y-1">
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between py-3 border-b border-[#F4F4F5] text-[14px] font-medium uppercase tracking-[0.08em] ${
                      item.isSale ? 'text-[#E11D48]' : 'text-[#111111] hover:text-[#0F3D2E]'
                    }`}
                  >
                    <span>
                      {item.label}
                      {item.isNew && (
                        <sup className="ml-1 text-[9px] font-semibold text-[#E11D48]">NEW</sup>
                      )}
                    </span>
                  </Link>
                ))}
                <Link
                  to="/#lookbook"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-3 border-b border-[#F4F4F5] text-[13px] uppercase tracking-[0.08em] text-[#52525B]"
                >
                  Lookbook
                </Link>
                <Link
                  to="/track-order"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-3 border-b border-[#F4F4F5] text-[13px] font-medium uppercase tracking-[0.08em] text-[#0F3D2E]"
                >
                  Track Your Order
                </Link>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="text-[12px] text-[#71717A]">Currency</span>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  aria-label="Select mobile currency"
                  className="border border-[#E5E7EB] bg-white px-3 py-1.5 text-[12px] font-mono text-[#111111]"
                >
                  {CURRENCIES.map((code) => (
                    <option key={code} value={code}>
                      {CURRENCY_META[code].label} ({CURRENCY_META[code].region})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
