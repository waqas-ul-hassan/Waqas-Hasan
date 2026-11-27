import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Banknote,
  CreditCard,
  Gift,
  Lock,
  ShieldCheck,
  Smartphone,
  Truck,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { SHIPPING_METHODS } from '../lib/commerce/catalog';
import {
  calculateCartTotals,
  createOrderId,
  formatMoney,
  validateShippingAddress,
} from '../lib/commerce/engine';
import type {
  PaymentMethodId,
  ShippingAddress,
  ShippingMethodId,
} from '../lib/commerce/types';

export function CheckoutPage() {
  const navigate = useNavigate();
  const cart = useStore((s) => s.cart);
  const promoCode = useStore((s) => s.promoCode);
  const giftWrap = useStore((s) => s.giftWrap);
  const giftNote = useStore((s) => s.giftNote);
  const currency = useStore((s) => s.currency);
  const saveOrder = useStore((s) => s.saveOrder);
  const clearCart = useStore((s) => s.clearCart);
  const announcementDismissed = useStore((s) => s.announcementDismissed);

  const [address, setAddress] = useState<ShippingAddress>({
    email: '',
    firstName: '',
    lastName: '',
    address1: '',
    address2: '',
    city: '',
    postalCode: '',
    country: 'Pakistan',
    phone: '',
  });
  const [shippingId, setShippingId] = useState<ShippingMethodId>('pk-express');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('cod');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const selectedShipping =
    SHIPPING_METHODS.find((m) => m.id === shippingId) ?? SHIPPING_METHODS[0];

  const totals = calculateCartTotals(cart, {
    promoCode,
    shippingMethod: selectedShipping,
    paymentMethod,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateShippingAddress(address);
    if (!validation.success) {
      const map: Record<string, string> = {};
      for (const issue of validation.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        map[key] = issue.message;
      }
      setErrors(map);
      return;
    }

    setErrors({});
    const orderId = createOrderId();
    saveOrder({
      id: orderId,
      createdAt: new Date().toISOString(),
      currency,
      items: cart,
      shippingAddress: validation.data,
      shippingMethod: selectedShipping,
      paymentMethod,
      codConfirmed: paymentMethod !== 'cod',
      promoCode: promoCode ?? undefined,
      giftWrap: giftWrap || undefined,
      giftNote: giftWrap && giftNote.trim() ? giftNote.trim() : undefined,
      subtotalPkr: totals.subtotalPkr,
      bundleDiscountPkr: totals.bundleDiscountPkr,
      promoDiscountPkr: totals.promoDiscountPkr,
      prepaidDiscountPkr: totals.prepaidDiscountPkr,
      discountPkr: totals.discountPkr,
      shippingPkr: totals.shippingPkr,
      totalPkr: totals.totalPkr,
      freeGiftIncluded: totals.qualifiesFreeGift,
    });
    clearCart();
    navigate(`/order/${orderId}`);
  };

  const headerOffsetClass = announcementDismissed ? 'pt-[72px]' : 'pt-[108px]';

  if (cart.length === 0) {
    return (
      <div className={`${headerOffsetClass} bg-[#FAFAF9] min-h-screen`}>
        <div className="mx-auto max-w-xl px-4 py-24 text-center space-y-5">
          <h1 className="font-serif text-[34px] text-[#141414]">
            Your Shopping Bag is Empty
          </h1>
          <p className="text-[14px] text-[#52525B]">
            Add a Stitched or Unstitched Women’s Shalwar Kameez to your bag to
            proceed to checkout.
          </p>
          <Link
            to="/collections"
            className="inline-flex items-center justify-center h-11 px-6 bg-[#0F3D2E] text-white text-[11.5px] font-medium uppercase tracking-[0.16em]"
          >
            Shop Shalwar Kameez
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`${headerOffsetClass} bg-[#FAFAF9] min-h-screen`}>
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8 lg:px-10 py-10 lg:py-14">
        <div className="mb-8 space-y-1">
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#0F3D2E]">
            Secure Checkout · Brand Studio
          </p>
          <h1 className="font-serif text-[36px] text-[#141414]">
            Delivery &amp; Payment
          </h1>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* Contact & Shipping */}
            <div className="bg-white border border-[#E4E4E7] p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-[24px] text-[#141414] border-b border-[#E4E4E7] pb-3">
                1. Delivery Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1.5 block">
                  <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#52525B]">
                    First Name *
                  </span>
                  <input
                    type="text"
                    value={address.firstName}
                    onChange={(e) =>
                      setAddress((a) => ({ ...a, firstName: e.target.value }))
                    }
                    className="w-full h-11 px-3.5 bg-[#FAFAF9] border border-[#E4E4E7] text-[13.5px] focus:outline-none focus:border-[#0F3D2E]"
                  />
                  {errors.firstName && (
                    <span className="text-[11px] text-[#B91C1C]">{errors.firstName}</span>
                  )}
                </label>

                <label className="space-y-1.5 block">
                  <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#52525B]">
                    Last Name *
                  </span>
                  <input
                    type="text"
                    value={address.lastName}
                    onChange={(e) =>
                      setAddress((a) => ({ ...a, lastName: e.target.value }))
                    }
                    className="w-full h-11 px-3.5 bg-[#FAFAF9] border border-[#E4E4E7] text-[13.5px] focus:outline-none focus:border-[#0F3D2E]"
                  />
                  {errors.lastName && (
                    <span className="text-[11px] text-[#B91C1C]">{errors.lastName}</span>
                  )}
                </label>

                <label className="space-y-1.5 block">
                  <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#52525B]">
                    Email Address *
                  </span>
                  <input
                    type="email"
                    value={address.email}
                    onChange={(e) =>
                      setAddress((a) => ({ ...a, email: e.target.value }))
                    }
                    className="w-full h-11 px-3.5 bg-[#FAFAF9] border border-[#E4E4E7] text-[13.5px] focus:outline-none focus:border-[#0F3D2E]"
                  />
                  {errors.email && (
                    <span className="text-[11px] text-[#B91C1C]">{errors.email}</span>
                  )}
                </label>

                <label className="space-y-1.5 block">
                  <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#52525B]">
                    WhatsApp / Phone *
                  </span>
                  <input
                    type="tel"
                    placeholder="+971 50 691 2556 or +92 300 0000000"
                    value={address.phone}
                    onChange={(e) =>
                      setAddress((a) => ({ ...a, phone: e.target.value }))
                    }
                    className="w-full h-11 px-3.5 bg-[#FAFAF9] border border-[#E4E4E7] text-[13.5px] focus:outline-none focus:border-[#0F3D2E]"
                  />
                  {errors.phone && (
                    <span className="text-[11px] text-[#B91C1C]">{errors.phone}</span>
                  )}
                </label>
              </div>

              <label className="space-y-1.5 block">
                <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#52525B]">
                  Street Address *
                </span>
                <input
                  type="text"
                  value={address.address1}
                  onChange={(e) =>
                    setAddress((a) => ({ ...a, address1: e.target.value }))
                  }
                  className="w-full h-11 px-3.5 bg-[#FAFAF9] border border-[#E4E4E7] text-[13.5px] focus:outline-none focus:border-[#0F3D2E]"
                />
                {errors.address1 && (
                  <span className="text-[11px] text-[#B91C1C]">{errors.address1}</span>
                )}
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="space-y-1.5 block">
                  <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#52525B]">
                    City *
                  </span>
                  <input
                    type="text"
                    value={address.city}
                    onChange={(e) =>
                      setAddress((a) => ({ ...a, city: e.target.value }))
                    }
                    className="w-full h-11 px-3.5 bg-[#FAFAF9] border border-[#E4E4E7] text-[13.5px] focus:outline-none focus:border-[#0F3D2E]"
                  />
                  {errors.city && (
                    <span className="text-[11px] text-[#B91C1C]">{errors.city}</span>
                  )}
                </label>

                <label className="space-y-1.5 block">
                  <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#52525B]">
                    Postal Code *
                  </span>
                  <input
                    type="text"
                    value={address.postalCode}
                    onChange={(e) =>
                      setAddress((a) => ({ ...a, postalCode: e.target.value }))
                    }
                    className="w-full h-11 px-3.5 bg-[#FAFAF9] border border-[#E4E4E7] text-[13.5px] focus:outline-none focus:border-[#0F3D2E]"
                  />
                  {errors.postalCode && (
                    <span className="text-[11px] text-[#B91C1C]">{errors.postalCode}</span>
                  )}
                </label>

                <label className="space-y-1.5 block">
                  <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#52525B]">
                    Country *
                  </span>
                  <select
                    value={address.country}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAddress((a) => ({ ...a, country: val }));
                      if (val !== 'Pakistan' && shippingId.startsWith('pk-')) {
                        setShippingId('intl-dhl');
                      } else if (val === 'Pakistan' && shippingId.startsWith('intl-')) {
                        setShippingId('pk-express');
                      }
                    }}
                    className="w-full h-11 px-3 bg-[#FAFAF9] border border-[#E4E4E7] text-[13.5px] focus:outline-none focus:border-[#0F3D2E]"
                  >
                    <option value="Pakistan">Pakistan</option>
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="United States">United States</option>
                    <option value="United Arab Emirates">United Arab Emirates</option>
                    <option value="Canada">Canada</option>
                  </select>
                </label>
              </div>
            </div>

            {/* Shipping Method */}
            <div className="bg-white border border-[#E4E4E7] p-6 sm:p-8 space-y-4">
              <h2 className="font-serif text-[24px] text-[#141414] border-b border-[#E4E4E7] pb-3 flex items-center gap-2">
                <Truck className="w-5 h-5 text-[#0F3D2E]" />
                2. Courier Dispatch
              </h2>

              <div className="space-y-2.5">
                {SHIPPING_METHODS.map((method) => {
                  const active = shippingId === method.id;
                  const isFree =
                    (method.id === 'pk-express' && totals.qualifiesFreeDomesticShipping) ||
                    (method.region === 'international' && totals.qualifiesFreeIntlShipping);
                  return (
                    <label
                      key={method.id}
                      className={`flex items-center justify-between gap-4 p-4 border cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#ECF3F0] border-[#0F3D2E]'
                          : 'bg-[#FAFAF9] border-[#E4E4E7] hover:border-[#0F3D2E]/40'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="shippingMethod"
                          checked={active}
                          onChange={() => setShippingId(method.id)}
                          className="mt-1 accent-[#0F3D2E]"
                        />
                        <div>
                          <p className="text-[13.5px] font-medium text-[#141414]">
                            {method.label}
                          </p>
                          <p className="text-[12px] text-[#52525B]">{method.eta}</p>
                        </div>
                      </div>
                      <span className="font-mono text-[12.5px] font-medium text-[#0F3D2E]">
                        {isFree ? 'FREE' : formatMoney(method.costPkr, currency)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white border border-[#E4E4E7] p-6 sm:p-8 space-y-4">
              <h2 className="font-serif text-[24px] text-[#141414] border-b border-[#E4E4E7] pb-3">
                3. Payment Option
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  [
                    {
                      id: 'cod' as PaymentMethodId,
                      label: 'Cash on Delivery',
                      note: 'Pakistan Doorstep',
                      icon: Banknote,
                    },
                    {
                      id: 'card' as PaymentMethodId,
                      label: 'Debit / Credit Card',
                      note: 'Save 5% Prepaid',
                      icon: CreditCard,
                    },
                    {
                      id: 'wallet' as PaymentMethodId,
                      label: 'JazzCash / EasyPaisa',
                      note: 'Save 5% Prepaid',
                      icon: Smartphone,
                    },
                  ] as const
                ).map((opt) => {
                  const active = paymentMethod === opt.id;
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`p-4 border text-left transition-colors cursor-pointer space-y-1.5 ${
                        active
                          ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                          : 'bg-[#FAFAF9] text-[#141414] border-[#E4E4E7] hover:border-[#0F3D2E]'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${active ? 'text-[#ECF3F0]' : 'text-[#0F3D2E]'}`} />
                      <p className="text-[13px] font-medium">{opt.label}</p>
                      <p className={`text-[11px] font-mono ${active ? 'text-[#ECF3F0]' : 'text-[#52525B]'}`}>
                        {opt.note}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Order Summary */}
          <aside className="lg:col-span-5 bg-white border border-[#E4E4E7] p-6 sm:p-8 space-y-5 lg:sticky lg:top-[124px]">
            <h2 className="font-serif text-[24px] text-[#141414] border-b border-[#E4E4E7] pb-3">
              Order Summary ({totals.itemCount})
            </h2>

            <ul className="divide-y divide-[#E4E4E7] max-h-[340px] overflow-y-auto pr-1">
              {cart.map((item) => (
                <li key={item.key} className="py-3 flex gap-3.5">
                  <img
                    src={item.image.src}
                    alt={item.title}
                    className="w-14 h-20 object-cover bg-[#F4F4F5] border border-[#E4E4E7] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-[15px] text-[#141414] line-clamp-2">
                      {item.title}
                    </p>
                    <p className="text-[11px] font-mono text-[#52525B] mt-0.5">
                      {item.colorName} · Size {item.size} · Qty {item.quantity}
                    </p>
                    <p className="font-mono text-[12.5px] text-[#141414] mt-1">
                      {formatMoney(item.pricePkr * item.quantity, currency)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            {totals.qualifiesFreeGift && (
              <div className="p-3 bg-[#ECF3F0] border border-[#0F3D2E]/20 flex items-center gap-2.5 text-[12px] text-[#0F3D2E]">
                <Gift className="w-4 h-4 shrink-0" />
                <span>Free {totals.freeGiftName} included</span>
              </div>
            )}

            {giftWrap && (
              <div className="p-3 bg-[#FAFAF9] border border-[#0F3D2E]/25 text-[12px] space-y-1">
                <p className="font-medium text-[#0F3D2E] flex items-center gap-1.5">
                  <Gift className="w-3.5 h-3.5" />
                  Complimentary Luxury Gift Box &amp; Card
                </p>
                {giftNote.trim() && (
                  <p className="text-[#52525B] italic">“{giftNote.trim()}”</p>
                )}
              </div>
            )}

            <div className="space-y-2 pt-3 border-t border-[#E4E4E7] text-[13px]">
              <div className="flex justify-between text-[#52525B]">
                <span>Subtotal</span>
                <span className="font-mono text-[#141414]">
                  {formatMoney(totals.subtotalPkr, currency)}
                </span>
              </div>
              {totals.bundleDiscountPkr > 0 && (
                <div className="flex justify-between text-[#0F3D2E]">
                  <span>Unstitched 2+ Suits Bundle (10%)</span>
                  <span className="font-mono">
                    −{formatMoney(totals.bundleDiscountPkr, currency)}
                  </span>
                </div>
              )}
              {totals.promoDiscountPkr > 0 && (
                <div className="flex justify-between text-[#0F3D2E]">
                  <span>Promo ({promoCode})</span>
                  <span className="font-mono">
                    −{formatMoney(totals.promoDiscountPkr, currency)}
                  </span>
                </div>
              )}
              {totals.prepaidDiscountPkr > 0 && (
                <div className="flex justify-between text-[#0F3D2E]">
                  <span>Prepaid Privilege (5%)</span>
                  <span className="font-mono">
                    −{formatMoney(totals.prepaidDiscountPkr, currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#52525B]">
                <span>Shipping</span>
                <span className="font-mono text-[#141414]">
                  {totals.shippingPkr === 0
                    ? 'FREE'
                    : formatMoney(totals.shippingPkr, currency)}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#E4E4E7] text-[16px] font-medium text-[#141414]">
                <span>Total</span>
                <span className="font-mono tabular-nums">
                  {formatMoney(totals.totalPkr, currency)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-12 bg-[#0F3D2E] text-white text-[12px] font-medium uppercase tracking-[0.18em] hover:bg-[#16523F] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              Place Order — {formatMoney(totals.totalPkr, currency)}
            </button>

            <p className="text-[11px] text-[#71717A] flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0F3D2E]" />
              14-Day Easy Exchange · Authentic Brand Studio Guarantee
            </p>
          </aside>
        </form>
      </div>
    </div>
  );
}
