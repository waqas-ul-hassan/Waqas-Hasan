import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Heart,
  Menu,
  PackageSearch,
  Search,
  ShoppingBag,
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
    label: 'New Arrivals',
    to: '/collections/new-arrivals',
    megaKey: null,
  },
  {
    label: 'Stitched Shalwar Kameez',
    to: '/collections/stitched',
    megaKey: 'stitched',
  },
  {
    label: 'Unstitched Shalwar Kameez',
    to: '/collections/unstitched',
    megaKey: 'unstitched',
  },
  {
    label: 'Festive Shalwar Kameez',
    to: '/collections/festive',
    megaKey: 'festive',
  },
  {
    label: 'Lookbook',
    to: '/#lookbook',
    megaKey: null,
  },
] as const;

const CURRENCIES: CurrencyCode[] = ['PKR', 'AED', 'GBP', 'USD', 'CAD'];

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

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeMega, setActiveMega] = useState<string | null>(null);

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
    return catalog
      .filter((p) => p.wearType === 'stitched' || p.wearType === 'daily-campus')
      .slice(0, 2);
  };

  return (
    <header
      className="fixed top-0 inset-x-0 z-40"
      onMouseLeave={() => setActiveMega(null)}
    >
      {/* Top Announcement Bar — Deep Botanical Emerald with Track Order Link */}
      {!announcementDismissed && (
        <div className="bg-[#0F3D2E] text-white">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4 text-[11px] tracking-[0.13em] uppercase">
            <Link
              to="/track-order"
              className="hidden md:inline-flex items-center gap-1.5 text-[#ECF3F0] hover:text-white transition-colors whitespace-nowrap"
            >
              <PackageSearch className="w-3.5 h-3.5" />
              Track Order
            </Link>
            <p className="truncate text-center flex-1 md:flex-none text-white">
              Free PK Shipping Rs. 5,000+ · Free Silk Gift Rs. 12,000+ · Code{' '}
              <span className="font-mono font-medium underline underline-offset-4">
                BRAND10
              </span>
            </p>
            <div className="flex items-center gap-2">
              <Link
                to="/track-order"
                className="md:hidden text-[10px] font-mono text-[#ECF3F0] underline underline-offset-2 whitespace-nowrap"
              >
                Track
              </Link>
              <button
                type="button"
                onClick={dismissAnnouncement}
                aria-label="Dismiss announcement"
                className="text-white/75 hover:text-white transition-colors p-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Crisp White Sticky Header (Zero Public Admin Button) */}
      <div
        className={`transition-all duration-300 border-b ${
          scrolled || activeMega
            ? 'bg-white/95 backdrop-blur-md border-[#E4E4E7] shadow-[0_6px_24px_rgba(20,20,20,0.05)]'
            : 'bg-white/90 backdrop-blur-md border-[#E4E4E7]/80'
        }`}
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-3">
          {/* Mobile Menu Toggle */}
          <div className="flex items-center gap-1 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="p-2 -ml-2 text-[#141414] hover:text-[#0F3D2E] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search Shalwar Kameez"
              className="p-2 text-[#141414] hover:text-[#0F3D2E] transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" />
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

          {/* Center: Exact 5 Women's Shalwar Kameez Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-6 min-w-0"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.to !== '/#lookbook' && location.pathname === item.to;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  onMouseEnter={() => setActiveMega(item.megaKey)}
                  className={`relative py-2 text-[10.5px] font-medium uppercase tracking-[0.12em] whitespace-nowrap transition-colors ${
                    isActive
                      ? 'text-[#0F3D2E]'
                      : 'text-[#52525B] hover:text-[#141414]'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#0F3D2E] transition-transform duration-300 origin-left ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Right: Currency + Predictive Search (⌘K) + Wishlist + Emerald Bag */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <label className="hidden xl:flex items-center border border-[#E4E4E7] bg-[#FAFAF9] px-2 h-9 text-[11px] font-mono text-[#141414]">
              <span className="sr-only">Currency</span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                aria-label="Select currency"
                className="bg-transparent text-[11px] font-mono text-[#141414] focus:outline-none cursor-pointer"
              >
                {CURRENCIES.map((code) => (
                  <option key={code} value={code}>
                    {CURRENCY_META[code].label}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search Shalwar Kameez (Cmd+K)"
              data-testid="header-search-btn"
              className="hidden lg:inline-flex items-center gap-2 h-9 px-2.5 border border-[#E4E4E7] bg-[#FAFAF9] text-[#52525B] hover:border-[#0F3D2E] hover:text-[#0F3D2E] transition-colors cursor-pointer"
            >
              <Search className="w-[15px] h-[15px]" />
              <span className="hidden 2xl:inline text-[10px] font-mono tracking-[0.06em]">
                ⌘K
              </span>
            </button>

            <Link
              to="/wishlist"
              aria-label={`Saved wishlist (${wishlist.length} items)`}
              className="relative inline-flex items-center justify-center w-9 h-9 text-[#141414] hover:text-[#0F3D2E] transition-colors"
            >
              <Heart className="w-[17px] h-[17px]" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 min-w-[15px] h-[15px] px-1 bg-[#0F3D2E] text-white text-[9px] font-mono flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              data-testid="header-bag-btn"
              aria-label={`Open shopping bag (${itemCount} items)`}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-[#0F3D2E] text-white text-[10.5px] font-medium uppercase tracking-[0.14em] hover:bg-[#16523F] transition-colors whitespace-nowrap cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Bag</span>
              <span className="font-mono text-[10.5px] tabular-nums">({itemCount})</span>
            </button>
          </div>
        </div>

        {/* Clean Editorial Mega Menu */}
        <AnimatePresence>
          {activeMega && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="hidden lg:block border-t border-[#E4E4E7] bg-white shadow-[0_18px_40px_rgba(20,20,20,0.08)]"
            >
              <div className="mx-auto max-w-[1440px] px-8 py-8 grid grid-cols-12 gap-8">
                <div className="col-span-3 space-y-3">
                  <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#0F3D2E]">
                    Shop by Silhouette
                  </p>
                  <ul className="space-y-2.5 text-[13px] text-[#52525B]">
                    <li>
                      <Link
                        to="/collections"
                        className="hover:text-[#0F3D2E] transition-colors"
                      >
                        All Women’s Shalwar Kameez
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/collections/stitched"
                        className="hover:text-[#0F3D2E] transition-colors"
                      >
                        Stitched (Ready-to-Wear)
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/collections/unstitched"
                        className="hover:text-[#0F3D2E] transition-colors"
                      >
                        Unstitched 3-Piece Suits
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/collections/festive"
                        className="hover:text-[#0F3D2E] transition-colors"
                      >
                        Festive &amp; Wedding Shalwar Kameez
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/collections/daily"
                        className="hover:text-[#0F3D2E] transition-colors"
                      >
                        Daily &amp; Campus 2-Piece / 3-Piece
                      </Link>
                    </li>
                  </ul>
                </div>

                <div className="col-span-3 space-y-3">
                  <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#0F3D2E]">
                    Shop by Fabric
                  </p>
                  <ul className="space-y-2.5 text-[13px] text-[#52525B]">
                    {['Lawn', 'Cambric', 'Cotton Chikankari', 'Raw Silk', 'Chiffon', 'Organza', 'Khaddar', 'Velvet'].map(
                      (fab) => (
                        <li key={fab}>
                          <Link
                            to={`/collections?fabric=${encodeURIComponent(fab)}`}
                            className="hover:text-[#0F3D2E] transition-colors"
                          >
                            {fab} Shalwar Kameez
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
                      className="group flex gap-4 p-3 border border-[#E4E4E7] bg-[#FAFAF9] hover:border-[#0F3D2E]/40 transition-colors"
                    >
                      <div className="w-20 aspect-[3/4] shrink-0 overflow-hidden bg-white">
                        <img
                          src={prod.colorways[0].images[0].src}
                          alt={prod.title}
                          style={{ objectPosition: prod.colorways[0].images[0].focalPoint ?? '50% 18%' }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="flex flex-col justify-between py-0.5 min-w-0">
                        <div>
                          <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#0F3D2E]">
                            {prod.pieceFabricSubtitle}
                          </span>
                          <p className="mt-1 font-serif text-[16px] leading-snug text-[#141414] group-hover:text-[#0F3D2E] transition-colors line-clamp-2">
                            {prod.title}
                          </p>
                        </div>
                        <span className="text-[11px] uppercase tracking-[0.14em] text-[#52525B] group-hover:text-[#0F3D2E]">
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

      {/* Mobile Navigation Drawer (Zero Public Admin Link) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
            className="lg:hidden bg-white border-b border-[#E4E4E7] shadow-xl max-h-[82vh] overflow-y-auto"
          >
            <div className="px-5 py-6 space-y-5">
              <div className="space-y-1">
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-3 border-b border-[#F4F4F5] font-serif text-[22px] text-[#141414] hover:text-[#0F3D2E]"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  to="/collections"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-3 border-b border-[#F4F4F5] text-[12px] uppercase tracking-[0.16em] text-[#0F3D2E] font-medium"
                >
                  View All Women’s Shalwar Kameez
                </Link>
                <Link
                  to="/track-order"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 py-3 border-b border-[#F4F4F5] text-[12px] uppercase tracking-[0.16em] text-[#141414] hover:text-[#0F3D2E]"
                >
                  <PackageSearch className="w-4 h-4 text-[#0F3D2E]" />
                  Track Your Order
                </Link>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] uppercase tracking-[0.14em] text-[#52525B]">
                    Currency:
                  </span>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                    aria-label="Select currency"
                    className="border border-[#E4E4E7] bg-[#FAFAF9] px-2.5 py-1.5 text-[12px] font-mono text-[#141414]"
                  >
                    {CURRENCIES.map((code) => (
                      <option key={code} value={code}>
                        {CURRENCY_META[code].label} ({CURRENCY_META[code].region})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
