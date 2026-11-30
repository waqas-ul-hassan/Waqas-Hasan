import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { User } from 'firebase/auth';
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Gift,
  Loader2,
  LogOut,
  Mail,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { SHIPPING_METHODS } from '../lib/commerce/catalog';
import {
  BRAND_SUPPORT_EMAIL,
  BRAND_WHATSAPP_DISPLAY,
  buildOrderGmailComposeUrl,
  buildWhatsAppCheckoutOrderUrl,
  calculateCartTotals,
  createOrderId,
  formatMoney,
  validateShippingAddress,
} from '../lib/commerce/engine';
import type {
  OrderRecord,
  PaymentMethodId,
  ShippingAddress,
  ShippingMethodId,
} from '../lib/commerce/types';
import {
  connectGmailSender,
  formatGoogleAuthError,
  getGoogleSessionSnapshot,
  initGoogleSession,
  sendOrderConfirmationEmail,
  signInCustomerWithGoogle,
  signOutGoogle,
} from '../lib/workspace/googleWorkspace';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { createOrderWithLiveTracking } from '../lib/firebase/firestoreOrders';

function launchExternalLink(url: string) {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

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

  const initialSession = getGoogleSessionSnapshot();
  const [googleUser, setGoogleUser] = useState<User | null>(initialSession.user);
  const [gmailToken, setGmailToken] = useState<string | null>(
    initialSession.gmailToken ?? initialSession.workspaceToken
  );
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isConnectingGmail, setIsConnectingGmail] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [address, setAddress] = useState<ShippingAddress>(() => {
    const parts = (initialSession.user?.displayName ?? '').trim().split(/\s+/);
    return {
      email: initialSession.user?.email ?? '',
      firstName: parts[0] ?? '',
      lastName: parts.slice(1).join(' '),
      address1: '',
      address2: '',
      city: '',
      postalCode: '',
      country: 'Pakistan',
      phone: '',
    };
  });
  const [shippingId, setShippingId] = useState<ShippingMethodId>('pk-express');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('cod');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Confirmation modal state (mandatory before sending Gmail via Workspace API)
  const [pendingOrder, setPendingOrder] = useState<OrderRecord | null>(null);
  const [sendEmailChecked, setSendEmailChecked] = useState(true);
  const [isDispatching, setIsDispatching] = useState(false);
  const [dispatchError, setDispatchError] = useState<string | null>(null);

  useEffect(() => {
    return initGoogleSession((snap) => {
      setGoogleUser(snap.user);
      setGmailToken(snap.gmailToken ?? snap.workspaceToken);
    });
  }, []);

  const prefillFromGoogleUser = (user: User) => {
    const parts = (user.displayName ?? '').trim().split(/\s+/);
    setAddress((prev) => ({
      ...prev,
      email: prev.email || user.email || '',
      firstName: prev.firstName || parts[0] || '',
      lastName: prev.lastName || parts.slice(1).join(' ') || '',
    }));
  };

  // Uses basic Firebase Google Sign-In (zero restricted Drive/Sheets scopes)
  const handleCustomerGoogleSignIn = async () => {
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      const result = await signInCustomerWithGoogle();
      setGoogleUser(result.user);
      prefillFromGoogleUser(result.user);
    } catch (err) {
      setAuthError(formatGoogleAuthError(err));
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Requests minimal gmail.send scope on demand when user wants automatic Gmail dispatch
  const handleConnectGmail = async () => {
    setIsConnectingGmail(true);
    setAuthError(null);
    setDispatchError(null);
    try {
      const result = await connectGmailSender();
      setGoogleUser(result.user);
      setGmailToken(result.accessToken);
      prefillFromGoogleUser(result.user);
    } catch (err) {
      const formatted = formatGoogleAuthError(err);
      setAuthError(formatted);
      setDispatchError(formatted);
    } finally {
      setIsConnectingGmail(false);
    }
  };

  const handleGoogleSignOut = async () => {
    await signOutGoogle();
    setGoogleUser(null);
    setGmailToken(null);
  };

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
    setDispatchError(null);

    const orderId = createOrderId();
    const draft: OrderRecord = {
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
      googleAccountEmail: googleUser?.email ?? undefined,
    };

    setPendingOrder(draft);
  };

  const handleConfirmCheckout = async () => {
    if (!pendingOrder) return;
    setIsDispatching(true);
    setDispatchError(null);

    let emailSent = false;
    let emailRecipients: string[] | undefined;

    if (gmailToken && sendEmailChecked) {
      try {
        const res = await sendOrderConfirmationEmail(gmailToken, pendingOrder);
        emailSent = true;
        emailRecipients = res.recipients;
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Could not send Gmail confirmation.';
        setDispatchError(
          `${msg} Your WhatsApp order link and pre-filled Gmail compose button remain ready on the invoice page.`
        );
      }
    }

    let finalOrder: OrderRecord = {
      ...pendingOrder,
      emailSent,
      emailRecipients,
      googleAccountEmail: googleUser?.email ?? pendingOrder.googleAccountEmail,
      cloudTracked: false,
    };

    try {
      const syncResult = await createOrderWithLiveTracking(finalOrder);
      finalOrder = {
        ...finalOrder,
        cloudTracked: syncResult.synced,
      };
    } catch (syncErr) {
      // Non-blocking: local invoice & WhatsApp dispatch still proceed cleanly
      console.error('Live tracking cloud sync fallback:', syncErr);
    }

    const whatsAppUrl = buildWhatsAppCheckoutOrderUrl(finalOrder);
    saveOrder(finalOrder);
    clearCart();
    setPendingOrder(null);
    setIsDispatching(false);

    // Launch WhatsApp directly with full customer details & store support email
    launchExternalLink(whatsAppUrl);
    navigate(`/order/${finalOrder.id}`, {
      state: {
        whatsappDispatched: true,
        emailSent,
        cloudTracked: finalOrder.cloudTracked,
      },
    });
  };

  const headerOffsetClass = announcementDismissed ? 'pt-[68px]' : 'pt-[100px]';

  if (cart.length === 0) {
    return (
      <div className={`${headerOffsetClass} bg-white min-h-screen`}>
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
    <div className={`${headerOffsetClass} bg-white min-h-screen`}>
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8 lg:px-10 py-10 lg:py-14">
        <div className="mb-8 space-y-1">
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#0F3D2E]">
            Secure Checkout · Brand Studio
          </p>
          <h1 className="font-serif text-[36px] text-[#141414]">
            Google Sign-In, Delivery &amp; WhatsApp Checkout
          </h1>
          <p className="text-[13.5px] text-[#52525B]">
            Complete your details below to launch your order directly in WhatsApp (
            {BRAND_WHATSAPP_DISPLAY}) with store copy to{' '}
            <span className="font-mono text-[#141414]">{BRAND_SUPPORT_EMAIL}</span>.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 0: Google Sign-In for Checkout & Client Email */}
            <section
              aria-label="Google Sign-In for Checkout"
              className="bg-white border border-[#E4E4E7] p-6 sm:p-8 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E4E4E7] pb-3">
                <div>
                  <p className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-[#0F3D2E]">
                    Client Account &amp; Email Receipt
                  </p>
                  <h2 className="font-serif text-[24px] text-[#141414]">
                    Google Sign-In
                  </h2>
                </div>
                {googleUser && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.12em] text-[#0F3D2E] bg-[#ECF3F0] border border-[#0F3D2E]/20 px-2.5 py-1 self-start sm:self-auto">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {gmailToken ? 'Signed In · Gmail Ready' : 'Signed In'}
                  </span>
                )}
              </div>

              {googleUser ? (
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-[#ECF3F0]/70 border border-[#0F3D2E]/20">
                    <div className="flex items-center gap-3 min-w-0">
                      {googleUser.photoURL ? (
                        <img
                          src={googleUser.photoURL}
                          alt={googleUser.displayName || 'Google user'}
                          className="w-10 h-10 object-cover border border-[#0F3D2E]/25 shrink-0"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-[#0F3D2E] text-white font-serif text-[16px] flex items-center justify-center shrink-0">
                          {(googleUser.displayName || googleUser.email || 'G')[0].toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-[14px] font-medium text-[#141414] truncate">
                          {googleUser.displayName || 'Brand Studio Client'}
                        </p>
                        <p className="text-[12px] font-mono text-[#52525B] truncate">
                          {googleUser.email}
                        </p>
                        <p className="text-[11.5px] text-[#0F3D2E] mt-0.5">
                          {gmailToken
                            ? `Automatic Gmail confirmation ready for client & ${BRAND_SUPPORT_EMAIL}`
                            : `Profile filled — connect Gmail below for automatic email sending, or use 1-click Gmail Compose`}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {!gmailToken && (
                        <button
                          type="button"
                          onClick={handleConnectGmail}
                          disabled={isConnectingGmail}
                          className="h-9 px-3.5 bg-[#0F3D2E] text-white text-[10.5px] font-medium uppercase tracking-[0.12em] hover:bg-[#16523F] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                        >
                          {isConnectingGmail ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Mail className="w-3.5 h-3.5" />
                          )}
                          Enable Auto Gmail
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleGoogleSignOut}
                        className="h-9 px-3.5 border border-[#0F3D2E]/30 bg-white text-[#141414] text-[11px] font-medium uppercase tracking-[0.12em] hover:border-[#0F3D2E] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-[13.5px] text-[#52525B] leading-relaxed">
                    Sign in with Google to auto-fill your client profile (no Drive or
                    Sheets access required), or continue directly to WhatsApp checkout
                    with pre-filled order email to{' '}
                    <span className="font-mono text-[#141414]">
                      {BRAND_SUPPORT_EMAIL}
                    </span>
                    .
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <GoogleSignInButton
                      onClick={handleCustomerGoogleSignIn}
                      loading={isLoggingIn}
                      label="Sign in with Google"
                    />
                    <span className="text-[11.5px] text-[#71717A]">
                      Or complete delivery details below for direct WhatsApp checkout.
                    </span>
                  </div>
                </div>
              )}

              {authError && (
                <p
                  role="alert"
                  className="text-[12px] text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 leading-relaxed"
                >
                  {authError}
                </p>
              )}
            </section>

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
                    Client Email Address *
                  </span>
                  <input
                    type="email"
                    placeholder="client@example.com"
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

            <div className="p-3.5 bg-[#FAFAF9] border border-[#E4E4E7] text-[12px] text-[#52525B] space-y-1">
              <p className="font-medium text-[#141414] flex items-center gap-1.5">
                <MessageCircle className="w-3.5 h-3.5 text-[#0F3D2E]" />
                Direct WhatsApp &amp; Email Dispatch
              </p>
              <p>
                Clicking Checkout sends your complete order details directly to{' '}
                <span className="font-mono text-[#141414]">{BRAND_WHATSAPP_DISPLAY}</span>{' '}
                including <span className="font-mono text-[#141414]">{BRAND_SUPPORT_EMAIL}</span>.
              </p>
            </div>

            <button
              type="submit"
              data-testid="checkout-submit-btn"
              className="w-full h-12 bg-[#0F3D2E] text-white text-[12px] font-medium uppercase tracking-[0.18em] hover:bg-[#16523F] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              Checkout &amp; Send to WhatsApp — {formatMoney(totals.totalPkr, currency)}
            </button>

            <p className="text-[11px] text-[#71717A] flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0F3D2E]" />
              14-Day Easy Exchange · Authentic Brand Studio Guarantee
            </p>
          </aside>
        </form>
      </div>

      {/* Explicit Confirmation Modal (required before sending Gmail & launching WhatsApp) */}
      {pendingOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-confirm-title"
          data-testid="checkout-confirm-modal"
          className="fixed inset-0 z-50 bg-[#141414]/60 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg bg-white border border-[#E4E4E7] shadow-2xl p-6 sm:p-8 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-[#E4E4E7] pb-4">
              <div>
                <p className="text-[10.5px] font-mono uppercase tracking-[0.2em] text-[#0F3D2E]">
                  Confirm Order Dispatch · {pendingOrder.id}
                </p>
                <h2
                  id="checkout-confirm-title"
                  className="font-serif text-[26px] text-[#141414] mt-0.5"
                >
                  Confirm WhatsApp &amp; Client Email
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close confirmation dialog"
                onClick={() => setPendingOrder(null)}
                disabled={isDispatching}
                className="w-9 h-9 border border-[#E4E4E7] text-[#52525B] hover:text-[#141414] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-[13px] text-[#52525B]">
              <div className="p-3.5 bg-[#FAFAF9] border border-[#E4E4E7] space-y-1">
                <p className="font-medium text-[#141414]">
                  {pendingOrder.shippingAddress.firstName}{' '}
                  {pendingOrder.shippingAddress.lastName} ·{' '}
                  {formatMoney(pendingOrder.totalPkr, pendingOrder.currency)}
                </p>
                <p>
                  {pendingOrder.shippingAddress.address1},{' '}
                  {pendingOrder.shippingAddress.city},{' '}
                  {pendingOrder.shippingAddress.country}
                </p>
                <p className="font-mono text-[12px] text-[#141414]">
                  WhatsApp Dispatch: {BRAND_WHATSAPP_DISPLAY} · Store Email:{' '}
                  {BRAND_SUPPORT_EMAIL}
                </p>
              </div>

              {gmailToken ? (
                <label className="flex items-start gap-3 p-3.5 bg-[#ECF3F0] border border-[#0F3D2E]/25 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sendEmailChecked}
                    onChange={(e) => setSendEmailChecked(e.target.checked)}
                    className="mt-0.5 accent-[#0F3D2E]"
                  />
                  <div className="space-y-0.5">
                    <p className="font-medium text-[#0F3D2E] flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5" />
                      Send Automatic Gmail Confirmation Now
                    </p>
                    <p className="text-[12px] text-[#141414]">
                      To: <span className="font-mono">{pendingOrder.shippingAddress.email}</span>
                      {pendingOrder.shippingAddress.email.toLowerCase() !==
                        BRAND_SUPPORT_EMAIL.toLowerCase() && (
                        <>
                          {' '}
                          · Cc: <span className="font-mono">{BRAND_SUPPORT_EMAIL}</span>
                        </>
                      )}
                    </p>
                  </div>
                </label>
              ) : (
                <div className="p-4 bg-[#FAFAF9] border border-[#E4E4E7] space-y-3">
                  <p className="text-[12.5px] text-[#141414]">
                    Send the order email to{' '}
                    <span className="font-mono">{pendingOrder.shippingAddress.email}</span>{' '}
                    &amp; <span className="font-mono">{BRAND_SUPPORT_EMAIL}</span>:
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleConnectGmail}
                      disabled={isConnectingGmail}
                      className="h-9 px-3.5 bg-white border border-[#747775] text-[#141414] text-[12px] font-medium hover:bg-[#F4F4F5] inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      {isConnectingGmail ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0F3D2E]" />
                      ) : (
                        <Mail className="w-3.5 h-3.5 text-[#0F3D2E]" />
                      )}
                      Connect Auto Gmail
                    </button>
                    <a
                      href={buildOrderGmailComposeUrl(pendingOrder)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 px-3.5 border border-[#0F3D2E] text-[#0F3D2E] text-[11px] font-medium uppercase tracking-[0.12em] hover:bg-[#ECF3F0] inline-flex items-center gap-1.5"
                    >
                      Open Pre-filled Gmail <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              )}

              {dispatchError && (
                <p
                  role="alert"
                  className="text-[12px] text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] p-3 leading-relaxed"
                >
                  {dispatchError}
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPendingOrder(null)}
                disabled={isDispatching}
                className="h-11 px-5 border border-[#E4E4E7] text-[#52525B] text-[11.5px] font-medium uppercase tracking-[0.14em] hover:border-[#141414] hover:text-[#141414] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmCheckout}
                disabled={isDispatching}
                data-testid="confirm-checkout-dispatch-btn"
                className="h-11 px-6 bg-[#0F3D2E] text-white text-[11.5px] font-medium uppercase tracking-[0.16em] hover:bg-[#16523F] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isDispatching ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Dispatching Order…
                  </>
                ) : (
                  <>
                    <MessageCircle className="w-4 h-4" />
                    {gmailToken && sendEmailChecked
                      ? 'Confirm, Send Email & Open WhatsApp'
                      : 'Confirm & Open WhatsApp'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
