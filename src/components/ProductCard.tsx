import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Heart, Plus, Scissors, ShoppingBag, X } from 'lucide-react';
import type { Product, SizeCode } from '../lib/commerce/types';
import {
  formatMoney,
  getCardCraftSubtitle,
  getDiscountPercent,
  getShortRetailTitle,
  isProductSoldOut,
} from '../lib/commerce/engine';
import { useStore } from '../store/useStore';

interface ProductCardProps {
  product: Product;
  priority?: boolean;
  index?: number;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const currency = useStore((s) => s.currency);
  const wishlist = useStore((s) => s.wishlist);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const addToCart = useStore((s) => s.addToCart);

  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [justAdded, setJustAdded] = useState<SizeCode | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const activeColor = product.colorways[0];
  const primaryImage = activeColor.images[0];
  const wishlisted = wishlist.includes(product.slug);
  const soldOut = isProductSoldOut(product);
  const isUnstitched = product.wearType === 'unstitched';
  const discountPercent = getDiscountPercent(product);
  const craftSubtitle = getCardCraftSubtitle(product);
  const shortTitle = getShortRetailTitle(product);

  const handleQuickAdd = (size: SizeCode) => {
    if (soldOut) return;
    addToCart(product, activeColor.name, size, {
      quantity: 1,
      stitchingOption: isUnstitched ? 'unstitched' : undefined,
    });
    setJustAdded(size);
    window.setTimeout(() => {
      setJustAdded(null);
      setQuickAddOpen(false);
    }, 900);
  };

  return (
    <article
      data-testid={`product-card-${product.slug}`}
      className="group flex flex-col bg-white"
    >
      {/* Borderless Sharp-Corner 3:4 Portrait Photo directly on #FFFFFF */}
      <div className="relative overflow-hidden bg-[#F4F4F5] aspect-[3/4]">
        <Link
          to={`/product/${product.slug}`}
          className="block h-full w-full focus-visible:outline-none"
          aria-label={product.title}
        >
          {imgFailed ? (
            <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center bg-[#F4F4F5] text-[#52525B]">
              <span className="font-serif text-[28px] text-[#0F3D2E] tracking-tight">
                BS
              </span>
              <span className="mt-2 text-[11px] text-[#71717A]">
                {craftSubtitle}
              </span>
            </div>
          ) : (
            <img
              src={primaryImage.src}
              alt={primaryImage.alt}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              style={{ objectPosition: primaryImage.focalPoint ?? '50% 18%' }}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          )}
        </Link>

        {/* Top-Right Translucent Circular Wishlist Heart */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.slug)}
          aria-label={
            wishlisted
              ? `Remove ${product.title} from wishlist`
              : `Save ${product.title} to wishlist`
          }
          aria-pressed={wishlisted}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-sm transition-all duration-200 cursor-pointer ${
            wishlisted
              ? 'bg-[#111111] text-white'
              : 'bg-white/80 text-[#111111] hover:bg-white'
          }`}
        >
          <Heart
            className={`w-[17px] h-[17px] ${wishlisted ? 'fill-current' : ''}`}
            strokeWidth={1.6}
          />
        </button>

        {/* Bottom-Left Translucent Circular + ADD Quick-Bag Button */}
        {!soldOut && !quickAddOpen && (
          <button
            type="button"
            onClick={() => setQuickAddOpen(true)}
            aria-label={`Quick add ${product.title}`}
            data-testid={`quick-add-trigger-${product.slug}`}
            className="absolute bottom-3 left-3 w-10 h-10 rounded-full bg-white/85 hover:bg-white text-[#111111] backdrop-blur-sm flex flex-col items-center justify-center leading-none transition-all duration-200 shadow-[0_2px_10px_rgba(17,17,17,0.08)] cursor-pointer"
          >
            <span className="relative inline-flex items-center justify-center">
              <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.7} />
              <Plus className="w-2 h-2 -ml-0.5 -mt-1.5" strokeWidth={2.5} />
            </span>
            <span className="text-[8px] font-semibold tracking-[0.06em] mt-0.5">
              ADD
            </span>
          </button>
        )}

        {/* Quick-Add Size / Stitching Popover */}
        {!soldOut && quickAddOpen && (
          <div
            data-testid={`quick-add-popover-${product.slug}`}
            className="absolute inset-x-2.5 bottom-2.5 bg-white/97 backdrop-blur-md border border-[#E5E7EB] p-3 shadow-lg z-10"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#111111]">
                {isUnstitched ? 'Select Option' : 'Select Size'}
              </span>
              <button
                type="button"
                onClick={() => setQuickAddOpen(false)}
                aria-label="Close quick add"
                className="text-[#71717A] hover:text-[#111111] p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {isUnstitched ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleQuickAdd('UNSTITCHED')}
                  className="flex-1 h-8 px-2.5 bg-[#0F3D2E] text-white text-[10.5px] font-medium uppercase tracking-[0.08em] hover:bg-[#16523F] transition-colors inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  {justAdded === 'UNSTITCHED' ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Added
                    </>
                  ) : (
                    'Unstitched'
                  )}
                </button>
                <Link
                  to={`/product/${product.slug}`}
                  className="h-8 px-2.5 border border-[#E5E7EB] text-[#111111] text-[10.5px] font-medium hover:border-[#0F3D2E] hover:text-[#0F3D2E] inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <Scissors className="w-3 h-3" /> Stitch
                </Link>
              </div>
            ) : (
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
                        className={`h-8 text-[11px] font-medium transition-colors ${
                          !available
                            ? 'bg-[#F4F4F5] text-[#A1A1AA] line-through cursor-not-allowed'
                            : isDone
                              ? 'bg-[#0F3D2E] text-white cursor-pointer'
                              : 'bg-white text-[#111111] border border-[#E5E7EB] hover:bg-[#0F3D2E] hover:text-white hover:border-[#0F3D2E] cursor-pointer'
                        }`}
                      >
                        {isDone ? '✓' : size}
                      </button>
                    );
                  })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Tight 4-Line Left-Aligned Commercial Retail Stack on Pure #FFFFFF */}
      <div className="pt-3 flex flex-col gap-1">
        {/* Line 1: Muted gray craft | fabric subtitle */}
        <p className="text-[12px] text-[#71717A] leading-tight">
          {craftSubtitle}
        </p>

        {/* Line 2: Regular black concise title */}
        <Link
          to={`/product/${product.slug}`}
          className="text-[14px] font-normal text-[#111111] hover:text-[#0F3D2E] transition-colors leading-snug truncate"
          title={product.title}
        >
          {shortTitle}
        </Link>

        {/* Line 3: Bold black tabular price + optional strikethrough */}
        <div className="flex items-baseline gap-2 pt-0.5">
          <span className="text-[14px] font-semibold text-[#111111] tabular-nums">
            {formatMoney(product.pricePkr, currency)}
          </span>
          {discountPercent > 0 && product.compareAtPkr && (
            <span className="text-[12px] text-[#71717A] line-through tabular-nums">
              {formatMoney(product.compareAtPkr, currency)}
            </span>
          )}
        </div>

        {/* Line 4: Tiny solid black New pill or red -XX% sale pill */}
        <div className="pt-1 flex items-center gap-1.5 min-h-[22px]">
          {soldOut ? (
            <span className="inline-block rounded-full bg-[#71717A] text-white px-2.5 py-0.5 text-[11px] font-medium leading-tight">
              Sold Out
            </span>
          ) : discountPercent > 0 ? (
            <span className="inline-block rounded-full bg-[#E11D48] text-white px-2.5 py-0.5 text-[11px] font-medium leading-tight tabular-nums">
              -{discountPercent}%
            </span>
          ) : product.isNewArrival || product.statusTag === 'NEW' ? (
            <span className="inline-block rounded-full bg-[#111111] text-white px-2.5 py-0.5 text-[11px] font-medium leading-tight">
              New
            </span>
          ) : product.statusTag === 'LIMITED' ? (
            <span className="inline-block rounded-full bg-[#0F3D2E] text-white px-2.5 py-0.5 text-[11px] font-medium leading-tight">
              Limited
            </span>
          ) : null}
        </div>
      </div>
    </article>
  );
}
