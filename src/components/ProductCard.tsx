import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Heart, Scissors, ShoppingBag } from 'lucide-react';
import { motion } from 'motion/react';
import type { Product, SizeCode } from '../lib/commerce/types';
import {
  formatMoney,
  getTotalStock,
  isProductSoldOut,
} from '../lib/commerce/engine';
import { useStore } from '../store/useStore';

interface ProductCardProps {
  product: Product;
  priority?: boolean;
  index?: number;
}

export function ProductCard({
  product,
  priority = false,
  index = 0,
}: ProductCardProps) {
  const currency = useStore((s) => s.currency);
  const wishlist = useStore((s) => s.wishlist);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const addToCart = useStore((s) => s.addToCart);

  const [activeColorIdx, setActiveColorIdx] = useState(0);
  const [justAdded, setJustAdded] = useState<SizeCode | null>(null);

  const activeColor = product.colorways[activeColorIdx] ?? product.colorways[0];
  const primaryImage = activeColor.images[0];
  const wishlisted = wishlist.includes(product.slug);
  const soldOut = isProductSoldOut(product);
  const totalStock = getTotalStock(product);
  const isUnstitched = product.wearType === 'unstitched';

  const handleQuickAdd = (size: SizeCode) => {
    if (soldOut) return;
    addToCart(product, activeColor.name, size, {
      quantity: 1,
      stitchingOption: isUnstitched ? 'unstitched' : undefined,
    });
    setJustAdded(size);
    window.setTimeout(() => setJustAdded(null), 1300);
  };

  // Single concise micro-label per card (zero visual clutter)
  const badgeLabel = soldOut
    ? 'SOLD OUT'
    : totalStock <= 4
      ? 'LOW STOCK'
      : product.statusTag ?? null;

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.04, 0.2), ease: [0.22, 1, 0.36, 1] }}
      data-testid={`product-card-${product.slug}`}
      className="group flex flex-col bg-white border border-[#E4E4E7] hover:border-[#0F3D2E]/45 transition-colors duration-300"
    >
      {/* Crisp Single-Image Media Frame (Zero Crossfade Double-Exposure Glitch) */}
      <div className="relative overflow-hidden bg-[#F4F4F5] aspect-[3/4]">
        <Link
          to={`/product/${product.slug}`}
          className="block h-full w-full focus-visible:outline-none"
          aria-label={product.title}
        >
          <img
            src={primaryImage.src}
            alt={primaryImage.alt}
            loading={priority ? 'eager' : 'lazy'}
            style={{ objectPosition: primaryImage.focalPoint ?? '50% 18%' }}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
          />
        </Link>

        {/* Top-Left Single Status Micro-Label */}
        {badgeLabel && (
          <div className="absolute top-3 left-3 pointer-events-none">
            <span
              className={`inline-block px-2.5 py-1 text-[9.5px] font-mono font-medium uppercase tracking-[0.16em] ${
                badgeLabel === 'SOLD OUT'
                  ? 'bg-[#141414] text-white'
                  : 'bg-[#ECF3F0] text-[#0F3D2E] border border-[#0F3D2E]/15'
              }`}
            >
              {badgeLabel}
            </span>
          </div>
        )}

        {/* Top-Right Wishlist Button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.slug)}
          aria-label={
            wishlisted
              ? `Remove ${product.title} from wishlist`
              : `Save ${product.title} to wishlist`
          }
          aria-pressed={wishlisted}
          className={`absolute top-3 right-3 w-9 h-9 flex items-center justify-center border transition-colors duration-200 cursor-pointer ${
            wishlisted
              ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
              : 'bg-white/95 text-[#141414] border-[#E4E4E7] hover:border-[#0F3D2E] hover:text-[#0F3D2E]'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Quick-Add Slide-Up Tray */}
        {!soldOut && (
          <div className="absolute inset-x-2.5 bottom-2.5 bg-white/96 backdrop-blur-sm border border-[#E4E4E7] p-2.5 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100 transition-all duration-250 shadow-sm">
            {isUnstitched ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickAdd('UNSTITCHED')}
                  className="flex-1 h-8 px-2.5 bg-[#0F3D2E] text-white text-[10px] font-medium uppercase tracking-[0.14em] hover:bg-[#16523F] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {justAdded === 'UNSTITCHED' ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Added
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-3 h-3" /> Quick Add Unstitched
                    </>
                  )}
                </button>
                <Link
                  to={`/product/${product.slug}`}
                  className="h-8 px-2.5 border border-[#E4E4E7] text-[#141414] text-[10px] font-medium uppercase tracking-[0.12em] hover:border-[#0F3D2E] hover:text-[#0F3D2E] flex items-center gap-1"
                  title="Order with Custom Atelier Stitching"
                >
                  <Scissors className="w-3 h-3" /> Stitch
                </Link>
              </div>
            ) : (
              <div>
                <p className="text-[9.5px] font-mono uppercase tracking-[0.16em] text-[#52525B] mb-1.5 text-center">
                  Quick Add Size
                </p>
                <div className="grid grid-cols-5 gap-1">
                  {product.sizes
                    .filter((s) => s !== 'UNSTITCHED')
                    .map((size) => {
                      const available = (product.inventory[size] ?? 0) > 0;
                      const isDone = justAdded === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          disabled={!available}
                          onClick={() => handleQuickAdd(size)}
                          className={`h-7 text-[10px] font-mono transition-colors ${
                            !available
                              ? 'bg-[#F4F4F5] text-[#A1A1AA] line-through cursor-not-allowed'
                              : isDone
                                ? 'bg-[#0F3D2E] text-white cursor-pointer'
                                : 'bg-[#FAFAF9] text-[#141414] border border-[#E4E4E7] hover:bg-[#0F3D2E] hover:text-white hover:border-[#0F3D2E] cursor-pointer'
                          }`}
                        >
                          {isDone ? '✓' : size}
                        </button>
                      );
                    })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Clean Typography Details */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <p className="text-[10.5px] font-mono uppercase tracking-[0.14em] text-[#0F3D2E]">
            {product.pieceFabricSubtitle}
          </p>
          <Link
            to={`/product/${product.slug}`}
            className="mt-1.5 block font-serif text-[18px] leading-[1.28] text-[#141414] group-hover:text-[#0F3D2E] transition-colors line-clamp-2"
          >
            {product.title}
          </Link>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F4F4F5]">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-[13px] font-medium text-[#141414] tabular-nums">
              {formatMoney(product.pricePkr, currency)}
            </span>
            {product.compareAtPkr && product.compareAtPkr > product.pricePkr && (
              <span className="font-mono text-[11px] text-[#71717A] line-through tabular-nums">
                {formatMoney(product.compareAtPkr, currency)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {product.colorways.map((cw, idx) => (
              <button
                key={cw.name}
                type="button"
                onClick={() => setActiveColorIdx(idx)}
                title={cw.name}
                aria-label={`View ${cw.name}`}
                className={`w-3.5 h-3.5 rounded-full border transition-transform cursor-pointer ${
                  idx === activeColorIdx
                    ? 'border-[#0F3D2E] ring-1 ring-[#0F3D2E] ring-offset-1 scale-110'
                    : 'border-[#D4D4D8]'
                }`}
                style={{ backgroundColor: cw.hex }}
              />
            ))}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
