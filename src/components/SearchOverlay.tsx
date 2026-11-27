import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../store/useStore';
import { useCatalog } from '../lib/commerce/useCatalog';
import { filterAndSortProducts, formatMoney } from '../lib/commerce/engine';

const POPULAR_SEARCH_CHIPS = [
  'Embroidered Lawn',
  'Unstitched 3-Piece',
  'Festive Raw Silk',
  'Custom Stitching',
  'Cotton Chikankari',
  'Winter Khaddar',
];

export function SearchOverlay() {
  const navigate = useNavigate();
  const catalog = useCatalog();
  const searchOpen = useStore((s) => s.searchOpen);
  const setSearchOpen = useStore((s) => s.setSearchOpen);
  const currency = useStore((s) => s.currency);
  const recentlyViewed = useStore((s) => s.recentlyViewed);

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!searchOpen) return;
    window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, setSearchOpen]);

  const trimmed = query.trim();

  const results = trimmed
    ? filterAndSortProducts(catalog, {
        fabrics: [],
        sizes: [],
        colors: [],
        query: trimmed,
        sort: 'featured',
      }).slice(0, 6)
    : catalog.slice(0, 6);

  const recentProducts = recentlyViewed
    .map((slug) => catalog.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 4);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    navigate(trimmed ? `/collections?q=${encodeURIComponent(trimmed)}` : '/collections');
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label="Search Brand Studio Women's Shalwar Kameez"
          data-testid="search-overlay"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 bg-[#141414]/45 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 bg-white border-b border-[#E4E4E7] shadow-2xl max-h-[88vh] overflow-y-auto"
          >
            <div className="mx-auto max-w-[1100px] px-4 sm:px-8 py-6 sm:py-8 space-y-6">
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-3 border-b border-[#141414] pb-3"
              >
                <Search className="w-5 h-5 text-[#0F3D2E] shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search Brand Studio Shalwar Kameez by fabric, shade, or occasion..."
                  className="flex-1 bg-transparent text-[16px] sm:text-[18px] text-[#141414] placeholder:text-[#71717A] focus:outline-none"
                />
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono text-[#71717A] border border-[#E4E4E7] bg-[#FAFAF9]">
                  ESC
                </span>
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="text-[11px] font-mono uppercase text-[#52525B] hover:text-[#141414] cursor-pointer"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="p-1.5 text-[#52525B] hover:text-[#141414] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </form>

              {/* Popular One-Click Search Chips */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10.5px] font-mono uppercase tracking-[0.16em] text-[#71717A] mr-1">
                  Popular:
                </span>
                {POPULAR_SEARCH_CHIPS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className={`px-3 py-1 border text-[11px] transition-colors cursor-pointer ${
                      query.toLowerCase() === term.toLowerCase()
                        ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                        : 'bg-[#FAFAF9] border-[#E4E4E7] text-[#52525B] hover:border-[#0F3D2E] hover:text-[#0F3D2E]'
                    }`}
                  >
                    {term}
                  </button>
                ))}
              </div>

              {/* Recently Viewed Rail inside Empty Search State */}
              {!trimmed && recentProducts.length > 0 && (
                <div className="space-y-3 pb-4 border-b border-[#E4E4E7]">
                  <p className="text-[10.5px] font-mono uppercase tracking-[0.16em] text-[#0F3D2E] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    Recently Viewed Shalwar Kameez
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                    {recentProducts.map((prod) => (
                      <Link
                        key={prod.id}
                        to={`/product/${prod.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="group flex gap-2.5 p-2 border border-[#E4E4E7] bg-[#ECF3F0]/45 hover:border-[#0F3D2E]/50 transition-colors"
                      >
                        <img
                          src={prod.colorways[0].images[0].src}
                          alt={prod.title}
                          className="w-12 aspect-[3/4] object-cover bg-white shrink-0"
                        />
                        <div className="min-w-0 flex flex-col justify-between py-0.5">
                          <p className="font-serif text-[13.5px] text-[#141414] group-hover:text-[#0F3D2E] line-clamp-2 leading-snug">
                            {prod.title}
                          </p>
                          <span className="font-mono text-[11px] text-[#0F3D2E]">
                            {formatMoney(prod.pricePkr, currency)}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Live Matching Results */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-[10.5px] font-mono uppercase tracking-[0.16em] text-[#52525B]">
                    {trimmed
                      ? `${results.length} Match${results.length === 1 ? '' : 'es'} for “${trimmed}”`
                      : 'Featured Women’s Shalwar Kameez'}
                  </p>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-[#0F3D2E] font-medium hover:text-[#16523F] cursor-pointer"
                  >
                    View All Results <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {results.length === 0 ? (
                  <p className="py-8 text-center text-[14px] text-[#52525B]">
                    No Shalwar Kameez matched “{trimmed}”. Try Embroidered Lawn,
                    Unstitched 3-Piece, Festive Raw Silk, or Custom Stitching.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {results.map((prod) => (
                      <Link
                        key={prod.id}
                        to={`/product/${prod.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="group flex gap-3 p-2.5 border border-[#E4E4E7] bg-[#FAFAF9] hover:border-[#0F3D2E]/50 transition-colors"
                      >
                        <img
                          src={prod.colorways[0].images[0].src}
                          alt={prod.title}
                          className="w-16 aspect-[3/4] object-cover bg-white shrink-0"
                        />
                        <div className="min-w-0 flex flex-col justify-between py-0.5">
                          <div>
                            <p className="text-[10px] font-mono uppercase text-[#0F3D2E]">
                              {prod.pieceFabricSubtitle}
                            </p>
                            <p className="font-serif text-[15px] text-[#141414] group-hover:text-[#0F3D2E] line-clamp-2 mt-0.5">
                              {prod.title}
                            </p>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[12px] text-[#141414] font-medium tabular-nums">
                              {formatMoney(prod.pricePkr, currency)}
                            </span>
                            <span className="text-[9.5px] font-mono text-[#71717A]">
                              {prod.seasonTag}
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
