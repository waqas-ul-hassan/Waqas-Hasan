import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../store/useStore';
import { useCatalog } from '../lib/commerce/useCatalog';
import { LOOKBOOK_ENTRIES } from '../lib/commerce/catalog';
import { formatMoney } from '../lib/commerce/engine';

export function LookbookDrawer() {
  const catalog = useCatalog();
  const activeLookbookId = useStore((s) => s.activeLookbookId);
  const setActiveLookbookId = useStore((s) => s.setActiveLookbookId);
  const currency = useStore((s) => s.currency);
  const addToCart = useStore((s) => s.addToCart);

  const entry = LOOKBOOK_ENTRIES.find((l) => l.id === activeLookbookId);

  useEffect(() => {
    if (!activeLookbookId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveLookbookId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeLookbookId, setActiveLookbookId]);

  const linkedProducts = entry
    ? entry.productSlugs
        .map((slug) => catalog.find((p) => p.slug === slug))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
    : [];

  return (
    <AnimatePresence>
      {entry && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shop This Shalwar Kameez Look"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveLookbookId(null)}
            className="fixed inset-0 bg-[#141414]/45 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-[440px] bg-white border-l border-[#E4E4E7] h-full flex flex-col shadow-2xl"
          >
            <div className="px-6 py-5 border-b border-[#E4E4E7] flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#0F3D2E]">
                  {entry.season} · #StyledByBrandStudio
                </p>
                <h2 className="font-serif text-[22px] text-[#141414] mt-0.5">
                  Shop The Look
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveLookbookId(null)}
                aria-label="Close lookbook drawer"
                className="p-2 -mr-2 text-[#52525B] hover:text-[#141414] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              <div className="aspect-[4/5] overflow-hidden bg-[#F4F4F5] border border-[#E4E4E7]">
                <img
                  src={entry.image.src}
                  alt={entry.image.alt}
                  style={{ objectPosition: entry.image.focalPoint ?? '50% 18%' }}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-1">
                <p className="font-mono text-[11px] text-[#0F3D2E]">{entry.handle}</p>
                <p className="text-[14px] text-[#52525B] leading-relaxed">{entry.caption}</p>
              </div>

              <div className="space-y-3 pt-2 border-t border-[#E4E4E7]">
                <p className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-[#52525B]">
                  Featured Shalwar Kameez
                </p>

                {linkedProducts.map((prod) => {
                  const defaultSize =
                    prod.wearType === 'unstitched' ? 'UNSTITCHED' : 'M';
                  return (
                    <div
                      key={prod.id}
                      className="p-3 border border-[#E4E4E7] bg-[#FAFAF9] flex gap-3.5"
                    >
                      <Link
                        to={`/product/${prod.slug}`}
                        onClick={() => setActiveLookbookId(null)}
                        className="w-16 aspect-[3/4] bg-white overflow-hidden shrink-0 border border-[#E4E4E7]"
                      >
                        <img
                          src={prod.colorways[0].images[0].src}
                          alt={prod.title}
                          className="w-full h-full object-cover"
                        />
                      </Link>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#0F3D2E]">
                            {prod.pieceFabricSubtitle}
                          </p>
                          <Link
                            to={`/product/${prod.slug}`}
                            onClick={() => setActiveLookbookId(null)}
                            className="font-serif text-[16px] text-[#141414] hover:text-[#0F3D2E] leading-snug line-clamp-2"
                          >
                            {prod.title}
                          </Link>
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="font-mono text-[12.5px] text-[#141414]">
                            {formatMoney(prod.pricePkr, currency)}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveLookbookId(null);
                              addToCart(prod, prod.colorways[0].name, defaultSize, {
                                quantity: 1,
                                stitchingOption:
                                  prod.wearType === 'unstitched'
                                    ? 'unstitched'
                                    : undefined,
                              });
                            }}
                            className="h-8 px-3 bg-[#0F3D2E] text-white text-[10px] font-medium uppercase tracking-[0.14em] hover:bg-[#16523F] inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <ShoppingBag className="w-3 h-3" />
                            Add
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
