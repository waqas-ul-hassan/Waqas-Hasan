import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Gift,
  Minus,
  Plus,
  Scissors,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../store/useStore';
import { useCatalog } from '../lib/commerce/useCatalog';
import {
  calculateCartTotals,
  formatMoney,
  VALID_PROMO_CODES,
} from '../lib/commerce/engine';

export function CartDrawer() {
  const catalog = useCatalog();
  const cartOpen = useStore((s) => s.cartOpen);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const cart = useStore((s) => s.cart);
  const promoCode = useStore((s) => s.promoCode);
  const setPromoCode = useStore((s) => s.setPromoCode);
  const currency = useStore((s) => s.currency);
  const updateQuantity = useStore((s) => s.updateQuantity);
  const removeFromCart = useStore((s) => s.removeFromCart);
  const addToCart = useStore((s) => s.addToCart);
  const giftWrap = useStore((s) => s.giftWrap);
  const giftNote = useStore((s) => s.giftNote);
  const setGiftWrap = useStore((s) => s.setGiftWrap);
  const setGiftNote = useStore((s) => s.setGiftNote);

  const [promoInput, setPromoInput] = useState(promoCode ?? '');
  const [promoError, setPromoError] = useState('');

  useEffect(() => {
    setPromoInput(promoCode ?? '');
  }, [promoCode]);

  useEffect(() => {
    if (!cartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cartOpen, setCartOpen]);

  const totals = calculateCartTotals(cart, { promoCode });

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromoCode(null);
      setPromoError('');
      return;
    }
    if (!VALID_PROMO_CODES[code]) {
      setPromoError('Invalid code. Try BRAND10, EID10, VIP10, or PREPAID5.');
      return;
    }
    setPromoError('');
    setPromoCode(code);
  };

  // Suggest 2 complementary Daily 2-Piece Shalwar Kameez suits not already in bag
  const cartIds = new Set(cart.map((c) => c.productId));
  const suggestions = catalog
    .filter((p) => !cartIds.has(p.id) && p.pieceType === '2-piece')
    .slice(0, 2);

  return (
    <AnimatePresence>
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 bg-[#141414]/45 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            data-testid="cart-drawer"
            className="relative z-10 w-full max-w-[440px] bg-white border-l border-[#E4E4E7] h-full flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#E4E4E7] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-[#0F3D2E]" />
                <h2 className="font-serif text-[22px] text-[#141414]">
                  Shopping Bag
                </h2>
                <span className="font-mono text-[11px] text-[#52525B] tabular-nums">
                  ({totals.itemCount})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close shopping bag"
                className="p-2 -mr-2 text-[#52525B] hover:text-[#141414] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 3-Tier Emerald Reward Progress Bar */}
            <div className="px-6 py-4 bg-[#FAFAF9] border-b border-[#E4E4E7] space-y-3">
              <div className="flex items-center justify-between gap-2 text-[12px]">
                {totals.nextMilestone ? (
                  <p className="text-[#141414]">
                    Add{' '}
                    <span className="font-mono font-semibold text-[#0F3D2E]">
                      {formatMoney(totals.nextMilestone.remainingPkr, currency)}
                    </span>{' '}
                    for <span className="font-medium">{totals.nextMilestone.label}</span>
                  </p>
                ) : (
                  <p className="text-[#0F3D2E] font-medium flex items-center gap-1.5">
                    <Check className="w-4 h-4" />
                    All 3 VIP Rewards Unlocked
                  </p>
                )}
              </div>

              <div className="h-1.5 w-full bg-[#E4E4E7] overflow-hidden">
                <div
                  className="h-full bg-[#0F3D2E] transition-all duration-500"
                  style={{ width: `${totals.progressPercent}%` }}
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                {totals.milestones.map((m) => (
                  <div
                    key={m.id}
                    className={`px-2 py-1.5 border text-center text-[10px] font-mono uppercase tracking-[0.08em] ${
                      m.unlocked
                        ? 'bg-[#ECF3F0] border-[#0F3D2E]/30 text-[#0F3D2E] font-medium'
                        : 'bg-white border-[#E4E4E7] text-[#71717A]'
                    }`}
                  >
                    {m.unlocked ? '✓ ' : ''}
                    {m.shortLabel}
                  </div>
                ))}
              </div>
            </div>

            {/* Items List */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {cart.length === 0 ? (
                <div className="py-16 text-center space-y-4">
                  <div className="w-12 h-12 mx-auto bg-[#ECF3F0] text-[#0F3D2E] flex items-center justify-center">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <p className="font-serif text-[22px] text-[#141414]">
                    Your bag is currently empty
                  </p>
                  <p className="text-[13px] text-[#52525B] max-w-xs mx-auto">
                    Explore our Stitched, Unstitched, and Festive Pakistani Women’s Shalwar Kameez.
                  </p>
                  <Link
                    to="/collections"
                    onClick={() => setCartOpen(false)}
                    className="inline-flex items-center justify-center h-11 px-6 bg-[#0F3D2E] text-white text-[11px] font-medium uppercase tracking-[0.16em] hover:bg-[#16523F] transition-colors"
                  >
                    Browse Shalwar Kameez
                  </Link>
                </div>
              ) : (
                <>
                  {totals.qualifiesFreeGift && (
                    <div className="p-3 bg-[#ECF3F0] border border-[#0F3D2E]/20 flex items-center gap-3">
                      <Gift className="w-4 h-4 text-[#0F3D2E] shrink-0" />
                      <div className="text-[12px]">
                        <p className="font-medium text-[#0F3D2E]">
                          Complimentary Gift Included
                        </p>
                        <p className="text-[#52525B]">{totals.freeGiftName}</p>
                      </div>
                    </div>
                  )}

                  <ul className="divide-y divide-[#E4E4E7]">
                    {cart.map((item) => (
                      <li key={item.key} className="py-4 first:pt-0 flex gap-4">
                        <Link
                          to={`/product/${item.slug}`}
                          onClick={() => setCartOpen(false)}
                          className="w-20 aspect-[3/4] bg-[#F4F4F5] shrink-0 overflow-hidden border border-[#E4E4E7]"
                        >
                          <img
                            src={item.image.src}
                            alt={item.title}
                            style={{ objectPosition: item.image.focalPoint ?? '50% 18%' }}
                            className="w-full h-full object-cover"
                          />
                        </Link>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                to={`/product/${item.slug}`}
                                onClick={() => setCartOpen(false)}
                                className="font-serif text-[16px] leading-snug text-[#141414] hover:text-[#0F3D2E] line-clamp-2"
                              >
                                {item.title}
                              </Link>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.key)}
                                aria-label={`Remove ${item.title}`}
                                className="text-[#71717A] hover:text-[#B91C1C] p-1 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <p className="mt-1 text-[11px] font-mono text-[#52525B]">
                              {item.colorName} · Size {item.size}
                            </p>

                            {item.stitchingOption && item.stitchingOption !== 'unstitched' && (
                              <p className="mt-1 inline-flex items-center gap-1 text-[10.5px] font-mono text-[#0F3D2E] bg-[#ECF3F0] px-2 py-0.5">
                                <Scissors className="w-3 h-3" />
                                {item.stitchingOption === 'custom-stitched'
                                  ? 'Custom Atelier Stitching'
                                  : 'Standard Atelier Stitching'}
                              </p>
                            )}

                            {item.customMeasurements && (
                              <p className="mt-1 text-[10.5px] text-[#52525B]">
                                Kameez {item.customMeasurements.shirtLength} · Chest{' '}
                                {item.customMeasurements.chest} · Shalwar{' '}
                                {item.customMeasurements.shalwarLength} ({item.customMeasurements.unit})
                              </p>
                            )}
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center border border-[#E4E4E7] bg-[#FAFAF9]">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.key, item.quantity - 1)}
                                aria-label="Decrease quantity"
                                className="w-7 h-7 flex items-center justify-center text-[#141414] hover:text-[#0F3D2E] cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-7 text-center font-mono text-[12px] tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.key, item.quantity + 1)}
                                aria-label="Increase quantity"
                                className="w-7 h-7 flex items-center justify-center text-[#141414] hover:text-[#0F3D2E] cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <span className="font-mono text-[13px] font-medium text-[#141414] tabular-nums">
                              {formatMoney(item.pricePkr * item.quantity, currency)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Complementary Everyday 2-Piece Shalwar Kameez Suggestions */}
                  {suggestions.length > 0 && (
                    <div className="pt-4 border-t border-[#E4E4E7] space-y-3">
                      <p className="text-[10.5px] font-mono uppercase tracking-[0.16em] text-[#52525B]">
                        Add an Everyday 2-Piece Shalwar Kameez
                      </p>
                      <div className="space-y-2.5">
                        {suggestions.map((sug) => (
                          <div
                            key={sug.id}
                            className="p-2.5 border border-[#E4E4E7] bg-[#FAFAF9] flex items-center gap-3"
                          >
                            <img
                              src={sug.colorways[0].images[0].src}
                              alt={sug.title}
                              className="w-12 h-16 object-cover bg-white shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-[13px] font-serif text-[#141414] truncate">
                                {sug.title}
                              </p>
                              <p className="text-[11px] font-mono text-[#52525B]">
                                {formatMoney(sug.pricePkr, currency)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                addToCart(sug, sug.colorways[0].name, 'M', {
                                  quantity: 1,
                                  openDrawer: true,
                                })
                              }
                              className="h-8 px-3 border border-[#0F3D2E] text-[#0F3D2E] hover:bg-[#0F3D2E] hover:text-white text-[10px] font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer"
                            >
                              + Add (M)
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {/* Complimentary Eid / Wedding Gift Note & Luxury Box */}
                  <div className="pt-4 border-t border-[#E4E4E7] space-y-2.5">
                    <label className="flex items-start gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={giftWrap}
                        onChange={(e) => setGiftWrap(e.target.checked)}
                        data-testid="cart-gift-toggle"
                        className="mt-0.5 w-4 h-4 accent-[#0F3D2E] cursor-pointer"
                      />
                      <span className="text-[12.5px] text-[#141414] leading-snug">
                        <span className="font-medium text-[#0F3D2E] inline-flex items-center gap-1">
                          <Gift className="w-3.5 h-3.5" />
                          Sending as an Eid / Wedding Gift?
                        </span>{' '}
                        Add a complimentary luxury box &amp; printed card note
                      </span>
                    </label>
                    {giftWrap && (
                      <div className="space-y-1">
                        <textarea
                          rows={2}
                          value={giftNote}
                          onChange={(e) => setGiftNote(e.target.value)}
                          placeholder="Write your personalized Eid, Nikkah, or family message (printed on Brand Studio ivory card)..."
                          data-testid="cart-gift-note"
                          className="w-full p-2.5 bg-[#FAFAF9] border border-[#0F3D2E]/35 text-[12px] text-[#141414] placeholder:text-[#71717A] focus:outline-none focus:border-[#0F3D2E] resize-none"
                        />
                        <p className="text-[10.5px] font-mono text-[#71717A] text-right">
                          {giftNote.length}/220 · Complimentary
                        </p>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Footer Totals & Checkout CTA */}
            {cart.length > 0 && (
              <div className="border-t border-[#E4E4E7] bg-[#FAFAF9] px-6 py-5 space-y-4">
                {/* Promo Code */}
                <form onSubmit={handleApplyPromo} className="space-y-1.5">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-3.5 h-3.5 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Promo code (BRAND10, EID10, VIP10)"
                        className="w-full h-9 pl-8 pr-3 bg-white border border-[#E4E4E7] text-[12px] font-mono uppercase text-[#141414] placeholder:text-[#71717A] placeholder:normal-case focus:outline-none focus:border-[#0F3D2E]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="h-9 px-4 border border-[#141414] text-[#141414] text-[10.5px] font-medium uppercase tracking-[0.14em] hover:bg-[#141414] hover:text-white transition-colors cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                  {promoError && (
                    <p className="text-[11px] text-[#B91C1C]">{promoError}</p>
                  )}
                  {totals.appliedPromoLabel && (
                    <p className="text-[11px] text-[#0F3D2E] flex items-center justify-between">
                      <span>Applied: {totals.appliedPromoLabel}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setPromoCode(null);
                          setPromoInput('');
                        }}
                        className="underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </p>
                  )}
                </form>

                {/* Price Breakdown */}
                <div className="space-y-1.5 text-[13px]">
                  <div className="flex justify-between text-[#52525B]">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums text-[#141414]">
                      {formatMoney(totals.subtotalPkr, currency)}
                    </span>
                  </div>
                  {totals.bundleDiscountPkr > 0 && (
                    <div className="flex justify-between text-[#0F3D2E]">
                      <span>Unstitched 2+ Suits Bundle (10%)</span>
                      <span className="font-mono tabular-nums">
                        −{formatMoney(totals.bundleDiscountPkr, currency)}
                      </span>
                    </div>
                  )}
                  {totals.promoDiscountPkr > 0 && (
                    <div className="flex justify-between text-[#0F3D2E]">
                      <span>Promo Discount</span>
                      <span className="font-mono tabular-nums">
                        −{formatMoney(totals.promoDiscountPkr, currency)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t border-[#E4E4E7] font-medium text-[#141414]">
                    <span>Estimated Total</span>
                    <span className="font-mono text-[15px] tabular-nums">
                      {formatMoney(totals.totalPkr, currency)}
                    </span>
                  </div>
                </div>

                <Link
                  to="/checkout"
                  onClick={() => setCartOpen(false)}
                  data-testid="drawer-checkout-btn"
                  className="w-full h-12 bg-[#0F3D2E] text-white text-[11.5px] font-medium uppercase tracking-[0.18em] hover:bg-[#16523F] transition-colors flex items-center justify-center gap-2"
                >
                  Proceed to Checkout
                </Link>

                <p className="text-[11px] text-[#71717A] flex items-center justify-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#0F3D2E]" />
                  Pakistan COD &amp; Worldwide DHL Express Available
                </p>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
