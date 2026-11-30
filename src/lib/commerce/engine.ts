import { z } from 'zod';
import type {
  CartItem,
  CategorySlug,
  CurrencyCode,
  CustomStitchingMeasurements,
  FabricType,
  FilterState,
  OccasionType,
  OrderRecord,
  PaymentMethodId,
  PieceType,
  Product,
  ProductStatusTag,
  SeasonTag,
  ShippingAddress,
  ShippingMethod,
  SizeCode,
  SortOption,
  StitchingOption,
  TrackingLookupResult,
  WearType,
} from './types';

// ── Currency Engine (PKR primary + UAE/UK/US/Canada diaspora support) ────────

export const CURRENCY_RATES_FROM_PKR: Record<CurrencyCode, number> = {
  PKR: 1,
  USD: 1 / 278,
  GBP: 1 / 356,
  AED: 1 / 75.7,
  CAD: 1 / 202,
};

export const CURRENCY_META: Record<
  CurrencyCode,
  { symbol: string; label: string; region: string }
> = {
  PKR: { symbol: 'Rs.', label: 'PKR', region: 'Pakistan' },
  AED: { symbol: 'AED', label: 'AED', region: 'UAE' },
  GBP: { symbol: '£', label: 'GBP', region: 'United Kingdom' },
  USD: { symbol: '$', label: 'USD', region: 'United States' },
  CAD: { symbol: 'CA$', label: 'CAD', region: 'Canada' },
};

export function convertFromPkr(amountPkr: number, currency: CurrencyCode): number {
  const rate = CURRENCY_RATES_FROM_PKR[currency] ?? 1;
  if (currency === 'PKR') return Math.round(amountPkr);
  return Math.round(amountPkr * rate);
}

export function formatMoney(amountPkr: number, currency: CurrencyCode = 'PKR'): string {
  const converted = convertFromPkr(amountPkr, currency);
  if (currency === 'PKR') {
    return `Rs. ${converted.toLocaleString('en-PK')}`;
  }
  if (currency === 'AED') {
    return `AED ${converted.toLocaleString('en-US')}`;
  }
  const symbol = CURRENCY_META[currency].symbol;
  return `${symbol}${converted.toLocaleString('en-US')}`;
}

// ── Promo Codes & 3-Tier Reward Thresholds (in PKR) ──────────────────────────

export const FREE_DOMESTIC_SHIPPING_THRESHOLD_PKR = 5000;
export const FREE_GIFT_THRESHOLD_PKR = 12000;
export const FREE_INTL_EXPRESS_THRESHOLD_PKR = 35000;

export const FREE_GIFT_NAME = 'Botanical Silk Scrunchie & Satin Pouch';
export const UNSTITCHED_BUNDLE_RATE = 0.1; // 10% off when ordering 2+ unstitched suits
export const PREPAID_DISCOUNT_RATE = 0.05; // 5% off prepaid card/wallet vs COD

export const VALID_PROMO_CODES: Record<string, { rate: number; label: string }> = {
  BRAND10: { rate: 0.1, label: '10% Brand Studio Welcome' },
  EID10: { rate: 0.1, label: '10% Festive Eid Privilege' },
  VIP10: { rate: 0.1, label: '10% VIP WhatsApp Drop' },
  PREPAID5: { rate: 0.05, label: '5% Extra Prepaid Privilege' },
};

// ── Stitching Helpers ────────────────────────────────────────────────────────

export function getStitchingFeePkr(
  product: Product,
  option: StitchingOption
): number {
  if (!product.stitchingConfig || option === 'unstitched') return 0;
  if (option === 'standard-stitched') return product.stitchingConfig.standardFeePkr;
  return product.stitchingConfig.customFeePkr;
}

export function getStitchingLeadTime(
  product: Product,
  option: StitchingOption
): string {
  if (!product.stitchingConfig) return 'Dispatches within 24 hours';
  if (option === 'unstitched') return product.stitchingConfig.unstitchedLeadTime;
  return product.stitchingConfig.stitchedLeadTime;
}

// ── Inventory & Admin Catalog Merging ────────────────────────────────────────

export function getTotalStock(product: Product): number {
  return Object.values(product.inventory).reduce((sum, count) => sum + count, 0);
}

export function isProductSoldOut(product: Product): boolean {
  return product.statusTag === 'SOLD OUT' || getTotalStock(product) <= 0;
}

export function getDiscountPercent(product: Product): number {
  if (!product.compareAtPkr || product.compareAtPkr <= product.pricePkr) {
    return 0;
  }
  return Math.round(((product.compareAtPkr - product.pricePkr) / product.compareAtPkr) * 100);
}

/**
 * Formats concise commercial retail fabric subtitle (e.g. "Embroidered | Lawn", "Printed | Khaddar").
 */
export function getCardCraftSubtitle(product: Product): string {
  const lowerTitle = `${product.title} ${product.pieceFabricSubtitle}`.toLowerCase();
  let craft = 'Embroidered';
  if (lowerTitle.includes('printed')) {
    craft = 'Printed';
  } else if (product.wearType === 'unstitched') {
    craft = 'Unstitched';
  } else if (lowerTitle.includes('chikankari')) {
    craft = 'Chikankari';
  }
  return `${craft} | ${product.fabric}`;
}

/**
 * Returns a concise commercial retail card title while preserving full SEO title on PDP.
 */
export function getShortRetailTitle(product: Product): string {
  const firstWord = product.title.split(' ')[0] ?? product.title;
  const pieceLabel = product.pieceType === '2-piece' ? '2-Piece' : '3-Piece';
  const suffix = product.wearType === 'unstitched' ? 'Unstitched Suit' : 'Shalwar Kameez';
  return `${firstWord} ${pieceLabel} ${suffix}`;
}

export function buildEffectiveCatalog(
  baseProducts: Product[],
  customProducts: Product[],
  priceOverrides: Record<string, number>,
  statusOverrides: Record<string, ProductStatusTag | ''>,
  deletedProductIds: string[]
): Product[] {
  const deletedSet = new Set(deletedProductIds);
  const merged = [...customProducts, ...baseProducts].filter(
    (p) => !deletedSet.has(p.id)
  );

  return merged.map((product) => {
    const overriddenPrice = priceOverrides[product.id];
    const overriddenStatus = statusOverrides[product.id];
    let next: Product = product;

    if (typeof overriddenPrice === 'number' && overriddenPrice > 0) {
      next = { ...next, pricePkr: Math.round(overriddenPrice) };
    }
    if (overriddenStatus !== undefined) {
      next = {
        ...next,
        statusTag: overriddenStatus === '' ? undefined : overriddenStatus,
      };
    }
    return next;
  });
}

// ── Cart Totals & 3-Tier Reward Calculation ──────────────────────────────────

export interface RewardMilestone {
  id: 'pk-shipping' | 'free-gift' | 'intl-express';
  label: string;
  shortLabel: string;
  thresholdPkr: number;
  unlocked: boolean;
  remainingPkr: number;
}

export interface CartTotals {
  itemCount: number;
  subtotalPkr: number;
  unstitchedCount: number;
  unstitchedBundleDiscountPkr: number;
  bundleDiscountPkr: number;
  promoDiscountPkr: number;
  prepaidDiscountPkr: number;
  discountPkr: number;
  shippingPkr: number;
  totalPkr: number;
  qualifiesFreeDomesticShipping: boolean;
  qualifiesFreeGift: boolean;
  qualifiesFreeIntlShipping: boolean;
  freeGiftName: string;
  milestones: RewardMilestone[];
  nextMilestone: RewardMilestone | null;
  progressPercent: number;
  appliedPromoLabel?: string;
}

export function calculateCartTotals(
  items: CartItem[],
  options: {
    promoCode?: string | null;
    shippingMethod?: ShippingMethod;
    paymentMethod?: PaymentMethodId;
  } = {}
): CartTotals {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalPkr = items.reduce(
    (sum, item) => sum + item.pricePkr * item.quantity,
    0
  );

  // Automatic 10% bundle discount when ordering 2+ unstitched suits
  const unstitchedItems = items.filter((i) => i.wearType === 'unstitched');
  const unstitchedCount = unstitchedItems.reduce((s, i) => s + i.quantity, 0);
  const unstitchedSubtotalPkr = unstitchedItems.reduce(
    (s, i) => s + i.pricePkr * i.quantity,
    0
  );
  const unstitchedBundleDiscountPkr =
    unstitchedCount >= 2 ? Math.round(unstitchedSubtotalPkr * UNSTITCHED_BUNDLE_RATE) : 0;

  const bundleDiscountPkr = unstitchedBundleDiscountPkr;
  const afterBundlePkr = Math.max(0, subtotalPkr - bundleDiscountPkr);

  // Promo code discount
  const normalizedCode = options.promoCode?.trim().toUpperCase() ?? '';
  const promo = normalizedCode ? VALID_PROMO_CODES[normalizedCode] : undefined;
  const promoDiscountPkr = promo ? Math.round(afterBundlePkr * promo.rate) : 0;
  const afterPromoPkr = Math.max(0, afterBundlePkr - promoDiscountPkr);

  // Prepaid 5% incentive (Card / Wallet vs Cash on Delivery)
  const isPrepaid =
    options.paymentMethod === 'card' || options.paymentMethod === 'wallet';
  const prepaidDiscountPkr = isPrepaid
    ? Math.round(afterPromoPkr * PREPAID_DISCOUNT_RATE)
    : 0;

  const discountPkr = bundleDiscountPkr + promoDiscountPkr + prepaidDiscountPkr;
  const afterAllDiscountsPkr = Math.max(0, subtotalPkr - discountPkr);

  // 3-Tier Reward Milestones
  const qualifiesFreeDomesticShipping =
    afterBundlePkr >= FREE_DOMESTIC_SHIPPING_THRESHOLD_PKR;
  const qualifiesFreeGift = afterBundlePkr >= FREE_GIFT_THRESHOLD_PKR;
  const qualifiesFreeIntlShipping =
    afterBundlePkr >= FREE_INTL_EXPRESS_THRESHOLD_PKR;

  const milestones: RewardMilestone[] = [
    {
      id: 'pk-shipping',
      label: 'Free Pakistan Shipping',
      shortLabel: 'Free PK Ship',
      thresholdPkr: FREE_DOMESTIC_SHIPPING_THRESHOLD_PKR,
      unlocked: qualifiesFreeDomesticShipping,
      remainingPkr: Math.max(0, FREE_DOMESTIC_SHIPPING_THRESHOLD_PKR - afterBundlePkr),
    },
    {
      id: 'free-gift',
      label: `Free ${FREE_GIFT_NAME}`,
      shortLabel: 'Free Silk Gift',
      thresholdPkr: FREE_GIFT_THRESHOLD_PKR,
      unlocked: qualifiesFreeGift,
      remainingPkr: Math.max(0, FREE_GIFT_THRESHOLD_PKR - afterBundlePkr),
    },
    {
      id: 'intl-express',
      label: 'Free Worldwide DHL Express',
      shortLabel: 'Free Intl DHL',
      thresholdPkr: FREE_INTL_EXPRESS_THRESHOLD_PKR,
      unlocked: qualifiesFreeIntlShipping,
      remainingPkr: Math.max(0, FREE_INTL_EXPRESS_THRESHOLD_PKR - afterBundlePkr),
    },
  ];

  const nextMilestone = milestones.find((m) => !m.unlocked) ?? null;
  const progressPercent = Math.min(
    100,
    Math.round((afterBundlePkr / FREE_INTL_EXPRESS_THRESHOLD_PKR) * 100)
  );

  let shippingPkr = 0;
  if (items.length > 0 && options.shippingMethod) {
    if (
      options.shippingMethod.id === 'pk-express' &&
      qualifiesFreeDomesticShipping
    ) {
      shippingPkr = 0;
    } else if (
      options.shippingMethod.region === 'international' &&
      qualifiesFreeIntlShipping
    ) {
      shippingPkr = 0;
    } else {
      shippingPkr = options.shippingMethod.costPkr;
    }
  }

  return {
    itemCount,
    subtotalPkr,
    unstitchedCount,
    unstitchedBundleDiscountPkr,
    bundleDiscountPkr,
    promoDiscountPkr,
    prepaidDiscountPkr,
    discountPkr,
    shippingPkr,
    totalPkr: afterAllDiscountsPkr + shippingPkr,
    qualifiesFreeDomesticShipping,
    qualifiesFreeGift,
    qualifiesFreeIntlShipping,
    freeGiftName: FREE_GIFT_NAME,
    milestones,
    nextMilestone,
    progressPercent,
    appliedPromoLabel: promo?.label,
  };
}

// ── Order Tracking Lookup (Live Session Orders + Demo Orders) ────────────────

function normalizeDigits(value: string): string {
  return value.replace(/\D+/g, '');
}

export function lookupOrderTracking(
  query: string,
  storedOrders: OrderRecord[],
  sampleOrders: TrackingLookupResult[]
): TrackingLookupResult | null {
  const trimmed = query.trim();
  if (!trimmed) return null;

  const upper = trimmed.toUpperCase();
  const digits = normalizeDigits(trimmed);

  // 1. Search real orders placed by this shopper first
  for (const order of storedOrders) {
    const idMatch = order.id.toUpperCase() === upper;
    const phoneDigits = normalizeDigits(order.shippingAddress.phone);
    const phoneMatch =
      digits.length >= 7 &&
      (phoneDigits === digits || phoneDigits.endsWith(digits) || digits.endsWith(phoneDigits));

    if (idMatch || phoneMatch) {
      const hasCustomStitch = order.items.some(
        (i) => i.stitchingOption && i.stitchingOption !== 'unstitched'
      );
      return {
        orderId: order.id,
        customerName: `${order.shippingAddress.firstName} ${order.shippingAddress.lastName}`,
        phone: order.shippingAddress.phone,
        destination: `${order.shippingAddress.city}, ${order.shippingAddress.country}`,
        placedDate: new Date(order.createdAt).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        etaLabel: hasCustomStitch
          ? 'Atelier Custom Tailoring · Ships in 5–7 business days'
          : order.shippingMethod.eta,
        courierLabel: order.shippingMethod.label,
        trackingNumber: order.courierCode ?? `BS-TRK-${order.id.replace(/[^0-9]/g, '')}`,
        stage: order.trackingStage ?? (hasCustomStitch ? 2 : 1),
        itemsSummary: order.items.map(
          (item) => `${item.title} (Size ${item.size} × ${item.quantity})`
        ),
        giftWrap: order.giftWrap,
        giftNote: order.giftNote,
      };
    }
  }

  // 2. Search sample dispatch orders for previewing tracking UX
  for (const sample of sampleOrders) {
    const idMatch = sample.orderId.toUpperCase() === upper;
    const sampleDigits = normalizeDigits(sample.phone);
    const phoneMatch =
      digits.length >= 7 &&
      (sampleDigits === digits || sampleDigits.endsWith(digits) || digits.endsWith(sampleDigits));

    if (idMatch || phoneMatch) {
      return sample;
    }
  }

  return null;
}

// ── Smart Catalog Filtering & URL SearchParams Sync ──────────────────────────

export function filterAndSortProducts(
  products: Product[],
  filters: FilterState
): Product[] {
  const query = filters.query?.trim().toLowerCase() ?? '';

  const filtered = products.filter((product) => {
    if (
      filters.category &&
      filters.category !== 'all' &&
      product.category !== filters.category
    ) {
      return false;
    }
    if (
      filters.department &&
      filters.department !== 'all' &&
      product.department !== filters.department
    ) {
      return false;
    }
    if (
      filters.wearType &&
      filters.wearType !== 'all' &&
      product.wearType !== filters.wearType
    ) {
      return false;
    }
    if (
      filters.pieceType &&
      filters.pieceType !== 'all' &&
      product.pieceType !== filters.pieceType
    ) {
      return false;
    }
    if (filters.fabrics.length > 0 && !filters.fabrics.includes(product.fabric)) {
      return false;
    }
    if (
      filters.occasion &&
      filters.occasion !== 'all' &&
      product.occasion !== filters.occasion
    ) {
      return false;
    }
    if (filters.onlyNewArrivals && !product.isNewArrival) {
      return false;
    }
    if (filters.onlyWinter) {
      const isWinter =
        product.seasonTag === 'Winter Heavyweight' ||
        product.occasion === 'Winter Edit' ||
        product.fabric === 'Khaddar' ||
        product.fabric === 'Velvet' ||
        product.fabric === 'Raw Silk';
      if (!isWinter) return false;
    }
    if (filters.onlySale) {
      if (getDiscountPercent(product) <= 0) return false;
    }
    if (
      typeof filters.minDiscountPercent === 'number' &&
      filters.minDiscountPercent > 0
    ) {
      if (getDiscountPercent(product) < filters.minDiscountPercent) return false;
    }
    if (filters.inStockOnly && isProductSoldOut(product)) {
      return false;
    }
    if (
      typeof filters.minPricePkr === 'number' &&
      product.pricePkr < filters.minPricePkr
    ) {
      return false;
    }
    if (
      typeof filters.maxPricePkr === 'number' &&
      product.pricePkr > filters.maxPricePkr
    ) {
      return false;
    }
    if (filters.sizes.length > 0) {
      const hasSize = filters.sizes.some(
        (size) => product.sizes.includes(size) && (product.inventory[size] ?? 0) > 0
      );
      if (!hasSize) return false;
    }
    if (filters.colors.length > 0) {
      const productColors = product.colorways.map((c) => c.name.toLowerCase());
      const hasColor = filters.colors.some((color) =>
        productColors.includes(color.toLowerCase())
      );
      if (!hasColor) return false;
    }
    if (query) {
      const haystack = [
        product.title,
        product.subtitle,
        product.pieceFabricSubtitle,
        product.fabric,
        product.seasonTag,
        product.occasion,
        product.material,
        product.category,
        product.sku,
        product.stitchingConfig ? 'custom stitching atelier tailoring unstitched' : '',
        ...product.colorways.map((c) => c.name),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  switch (filters.sort) {
    case 'price-asc':
      sorted.sort((a, b) => a.pricePkr - b.pricePkr);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.pricePkr - a.pricePkr);
      break;
    case 'newest':
      sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
    case 'featured':
    default:
      sorted.sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)));
      break;
  }

  return sorted;
}

const VALID_WEAR_TYPES = new Set<WearType>([
  'stitched',
  'unstitched',
  'festive-formal',
  'daily-campus',
]);

const VALID_PIECE_TYPES = new Set<PieceType>(['3-piece', '2-piece']);

const VALID_FABRICS = new Set<FabricType>([
  'Lawn',
  'Cambric',
  'Cotton Chikankari',
  'Khaddar',
  'Chiffon',
  'Organza',
  'Raw Silk',
  'Velvet',
]);

const VALID_OCCASIONS = new Set<OccasionType>([
  'Daily Casual',
  'University / Campus Edit',
  'Festive / Eid',
  'Wedding / Shaadi',
  'Winter Edit',
]);

const VALID_SIZES = new Set<SizeCode>(['XS', 'S', 'M', 'L', 'XL', 'UNSTITCHED']);

const VALID_SORTS = new Set<SortOption>([
  'featured',
  'newest',
  'price-asc',
  'price-desc',
]);

export function parseFiltersFromSearchParams(
  params: URLSearchParams,
  defaults: Partial<FilterState> = {}
): FilterState {
  const wearParam = params.get('wear') as WearType | null;
  const pieceParam = params.get('piece') as PieceType | null;
  const occasionParam = params.get('occasion') as OccasionType | null;
  const sortParam = params.get('sort') as SortOption | null;

  const fabricsRaw = params.get('fabric');
  const fabrics = fabricsRaw
    ? (fabricsRaw
        .split(',')
        .filter((f): f is FabricType => VALID_FABRICS.has(f as FabricType)))
    : [];

  const sizesRaw = params.get('size');
  const sizes = sizesRaw
    ? (sizesRaw
        .split(',')
        .filter((s): s is SizeCode => VALID_SIZES.has(s as SizeCode)))
    : [];

  const colorsRaw = params.get('color');
  const colors = colorsRaw ? colorsRaw.split(',').filter(Boolean) : [];

  const maxPriceRaw = params.get('maxPrice');
  const maxPriceNum = maxPriceRaw ? Number(maxPriceRaw) : undefined;
  const minDiscountRaw = params.get('discount');
  const minDiscountNum = minDiscountRaw ? Number(minDiscountRaw) : undefined;

  return {
    category: defaults.category ?? 'all',
    department: defaults.department ?? 'all',
    onlyNewArrivals: defaults.onlyNewArrivals ?? false,
    onlyWinter: defaults.onlyWinter ?? false,
    onlySale: defaults.onlySale ?? false,
    minDiscountPercent:
      typeof minDiscountNum === 'number' && !Number.isNaN(minDiscountNum) && minDiscountNum > 0
        ? minDiscountNum
        : undefined,
    wearType:
      wearParam && VALID_WEAR_TYPES.has(wearParam)
        ? wearParam
        : defaults.wearType ?? 'all',
    pieceType:
      pieceParam && VALID_PIECE_TYPES.has(pieceParam) ? pieceParam : 'all',
    fabrics,
    occasion:
      occasionParam && VALID_OCCASIONS.has(occasionParam)
        ? occasionParam
        : 'all',
    sizes,
    colors,
    maxPricePkr:
      typeof maxPriceNum === 'number' && !Number.isNaN(maxPriceNum) && maxPriceNum > 0
        ? maxPriceNum
        : undefined,
    inStockOnly: params.get('inStock') === '1',
    query: params.get('q') ?? undefined,
    sort: sortParam && VALID_SORTS.has(sortParam) ? sortParam : 'featured',
  };
}

export function serializeFiltersToSearchParams(filters: FilterState): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.wearType && filters.wearType !== 'all') {
    params.set('wear', filters.wearType);
  }
  if (filters.pieceType && filters.pieceType !== 'all') {
    params.set('piece', filters.pieceType);
  }
  if (filters.fabrics.length > 0) {
    params.set('fabric', filters.fabrics.join(','));
  }
  if (filters.occasion && filters.occasion !== 'all') {
    params.set('occasion', filters.occasion);
  }
  if (filters.sizes.length > 0) {
    params.set('size', filters.sizes.join(','));
  }
  if (filters.colors.length > 0) {
    params.set('color', filters.colors.join(','));
  }
  if (filters.maxPricePkr) {
    params.set('maxPrice', String(filters.maxPricePkr));
  }
  if (filters.minDiscountPercent && filters.minDiscountPercent > 0) {
    params.set('discount', String(filters.minDiscountPercent));
  }
  if (filters.inStockOnly) {
    params.set('inStock', '1');
  }
  if (filters.query) {
    params.set('q', filters.query);
  }
  if (filters.sort && filters.sort !== 'featured') {
    params.set('sort', filters.sort);
  }
  return params;
}

export function getAvailableColors(products: Product[]): { name: string; hex: string }[] {
  const map = new Map<string, string>();
  for (const product of products) {
    for (const colorway of product.colorways) {
      if (!map.has(colorway.name)) {
        map.set(colorway.name, colorway.hex);
      }
    }
  }
  return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
}

// ── Find My Fit Recommendation Engine ────────────────────────────────────────

export interface FitQuizInput {
  heightCm: number;
  weightKg: number;
  fitPreference: 'fitted' | 'regular' | 'relaxed';
}

export interface FitRecommendation {
  recommendedSize: Exclude<SizeCode, 'UNSTITCHED'>;
  confidenceLabel: string;
  explanation: string;
}

export function recommendPakistaniSize(input: FitQuizInput): FitRecommendation {
  const heightM = Math.max(1.35, Math.min(1.95, input.heightCm / 100));
  const bmi = input.weightKg / (heightM * heightM);

  let score = bmi;
  if (input.fitPreference === 'fitted') score -= 1.2;
  if (input.fitPreference === 'relaxed') score += 1.6;

  let recommendedSize: Exclude<SizeCode, 'UNSTITCHED'> = 'M';
  if (score < 19.5) recommendedSize = 'XS';
  else if (score < 22.8) recommendedSize = 'S';
  else if (score < 26.2) recommendedSize = 'M';
  else if (score < 30.2) recommendedSize = 'L';
  else recommendedSize = 'XL';

  const fitCopy =
    input.fitPreference === 'relaxed'
      ? 'extra ease across the kameez and shalwar drape'
      : input.fitPreference === 'fitted'
        ? 'a crisp, tailored shoulder and waist line'
        : 'our signature balanced straight Pakistani kameez cut';

  return {
    recommendedSize,
    confidenceLabel: '94% Match · Verified by Brand Studio Atelier Sizing',
    explanation: `Based on ${Math.round(input.heightCm)} cm height, ${Math.round(input.weightKg)} kg, and ${fitCopy}.`,
  };
}

// ── Live Brand Studio WhatsApp Concierge (+971 50 691 2556) ──────────────────

const envMeta =
  typeof import.meta !== 'undefined'
    ? (import.meta as unknown as { env?: Record<string, string | undefined> }).env
    : undefined;

export const BRAND_WHATSAPP_NUMBER =
  envMeta?.VITE_WHATSAPP_NUMBER?.replace(/\D+/g, '') || '971506912556';
export const BRAND_WHATSAPP_DISPLAY = '+971 50 691 2556';
export const BRAND_SUPPORT_EMAIL = 'Rayantazeem5@gmail.com';
export const BRAND_SITE_URL = (envMeta?.VITE_SITE_URL ?? '').replace(/\/+$/, '');

export function buildWhatsAppOrderUrl(params: {
  product: Product;
  colorName: string;
  size: SizeCode;
  currency: CurrencyCode;
  stitchingOption?: StitchingOption;
  customMeasurements?: CustomStitchingMeasurements;
  productUrl?: string;
}): string {
  const fee = params.stitchingOption
    ? getStitchingFeePkr(params.product, params.stitchingOption)
    : 0;
  const priceText = formatMoney(params.product.pricePkr + fee, params.currency);

  const resolvedUrl =
    params.productUrl ??
    (typeof window !== 'undefined'
      ? window.location.href
      : BRAND_SITE_URL
        ? `${BRAND_SITE_URL}/product/${params.product.slug}`
        : `/product/${params.product.slug}`);

  const lines = [
    `Assalam-o-Alaikum Brand Studio, I would like to order / inquire about:`,
    `• Suit: ${params.product.title} (${params.product.sku})`,
    `• Piece & Fabric: ${params.product.pieceFabricSubtitle}`,
    `• Shade: ${params.colorName}`,
    `• Size / Option: ${params.stitchingOption ? `${params.stitchingOption} (${params.size})` : params.size}`,
    `• Price: ${priceText}`,
    `• Link: ${resolvedUrl}`,
  ];

  if (params.customMeasurements) {
    const m = params.customMeasurements;
    lines.push(
      `• Custom Measurements (${m.unit}): Kameez Length ${m.shirtLength}, Chest ${m.chest}, Waist ${m.waist}, Sleeve ${m.sleeveLength}, Shalwar ${m.shalwarLength}`
    );
  }

  lines.push(`Please confirm availability & delivery timeline.`);
  return `https://wa.me/${BRAND_WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function formatPaymentMethodLabel(method: PaymentMethodId): string {
  if (method === 'cod') return 'Cash on Delivery (COD)';
  if (method === 'card') return 'Debit / Credit Card (Prepaid)';
  return 'JazzCash / EasyPaisa (Prepaid)';
}

export function buildWhatsAppCheckoutOrderUrl(order: OrderRecord): string {
  const addr = order.shippingAddress;
  const fullName = `${addr.firstName} ${addr.lastName}`.trim();
  const streetLine = addr.address2
    ? `${addr.address1}, ${addr.address2}`
    : addr.address1;

  const itemLines = order.items.map((item, idx) => {
    const stitchNote = item.stitchingOption
      ? ` | ${item.stitchingOption}`
      : '';
    const customNote = item.customMeasurements
      ? ` [Custom (${item.customMeasurements.unit}): Kameez ${item.customMeasurements.shirtLength}, Chest ${item.customMeasurements.chest}, Waist ${item.customMeasurements.waist}, Sleeve ${item.customMeasurements.sleeveLength}, Shalwar ${item.customMeasurements.shalwarLength}]`
      : '';
    return `${idx + 1}. ${item.title} (${item.colorName}, Size ${item.size}${stitchNote}) × ${item.quantity} — ${formatMoney(item.pricePkr * item.quantity, order.currency)}${customNote}`;
  });

  const lines = [
    `Assalam-o-Alaikum Brand Studio! New Checkout Order Confirmed:`,
    ``,
    `Order ID: ${order.id}`,
    `Store Email: ${BRAND_SUPPORT_EMAIL}`,
    ``,
    `--- Customer & Delivery Details ---`,
    `Name: ${fullName}`,
    `Client Email: ${addr.email}`,
    `Phone / WhatsApp: ${addr.phone}`,
    `Address: ${streetLine}, ${addr.city} ${addr.postalCode}, ${addr.country}`,
    `Courier: ${order.shippingMethod.label} (${order.shippingMethod.eta})`,
    `Payment: ${formatPaymentMethodLabel(order.paymentMethod)}`,
    ``,
    `--- Ordered Suits (${order.items.reduce((s, i) => s + i.quantity, 0)}) ---`,
    ...itemLines,
    ``,
    `--- Order Totals ---`,
    `Subtotal: ${formatMoney(order.subtotalPkr, order.currency)}`,
  ];

  if (order.discountPkr > 0) {
    lines.push(`Savings: -${formatMoney(order.discountPkr, order.currency)}`);
  }
  if (order.promoCode) {
    lines.push(`Promo Code: ${order.promoCode}`);
  }
  lines.push(
    `Shipping: ${order.shippingPkr === 0 ? 'FREE' : formatMoney(order.shippingPkr, order.currency)}`
  );
  lines.push(`Grand Total: ${formatMoney(order.totalPkr, order.currency)}`);

  if (order.freeGiftIncluded) {
    lines.push(`Complimentary Gift: ${FREE_GIFT_NAME}`);
  }
  if (order.giftWrap) {
    lines.push(
      `Luxury Gift Box: Included${order.giftNote ? ` — Note: "${order.giftNote}"` : ''}`
    );
  }

  lines.push(``);
  lines.push(`Please confirm dispatch & tracking details. Copy sent to ${BRAND_SUPPORT_EMAIL}.`);

  return `https://wa.me/${BRAND_WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildOrderEmailText(order: OrderRecord): string {
  const addr = order.shippingAddress;
  const fullName = `${addr.firstName} ${addr.lastName}`.trim();
  const streetLine = addr.address2
    ? `${addr.address1}, ${addr.address2}`
    : addr.address1;

  const itemLines = order.items.map((item, idx) => {
    const stitchNote = item.stitchingOption ? ` · ${item.stitchingOption}` : '';
    return `  ${idx + 1}. ${item.title} (${item.colorName}, Size ${item.size}${stitchNote}) × ${item.quantity} — ${formatMoney(item.pricePkr * item.quantity, order.currency)}`;
  });

  return [
    `Assalam-o-Alaikum ${fullName},`,
    ``,
    `Thank you for shopping with Brand Studio (Created by Waqas).`,
    `Your Women's Shalwar Kameez order has been registered and confirmed.`,
    ``,
    `ORDER REFERENCE: ${order.id}`,
    `DATE: ${new Date(order.createdAt).toLocaleString('en-US')}`,
    `STORE CONCIERGE EMAIL: ${BRAND_SUPPORT_EMAIL}`,
    `WHATSAPP CONCIERGE: ${BRAND_WHATSAPP_DISPLAY}`,
    ``,
    `DELIVERY INFORMATION`,
    `  Name: ${fullName}`,
    `  Email: ${addr.email}`,
    `  Phone: ${addr.phone}`,
    `  Address: ${streetLine}, ${addr.city} ${addr.postalCode}, ${addr.country}`,
    `  Courier: ${order.shippingMethod.label} (${order.shippingMethod.eta})`,
    `  Payment: ${formatPaymentMethodLabel(order.paymentMethod)}`,
    ``,
    `ORDERED ITEMS`,
    ...itemLines,
    ``,
    `SUMMARY`,
    `  Subtotal: ${formatMoney(order.subtotalPkr, order.currency)}`,
    ...(order.discountPkr > 0
      ? [`  Savings: -${formatMoney(order.discountPkr, order.currency)}`]
      : []),
    `  Shipping: ${order.shippingPkr === 0 ? 'FREE' : formatMoney(order.shippingPkr, order.currency)}`,
    `  Total: ${formatMoney(order.totalPkr, order.currency)}`,
    ...(order.freeGiftIncluded ? [`  Complimentary Gift: ${FREE_GIFT_NAME}`] : []),
    ...(order.giftWrap
      ? [`  Gift Box: Included${order.giftNote ? ` ("${order.giftNote}")` : ''}`]
      : []),
    ``,
    `For instant styling or dispatch updates, message us on WhatsApp at ${BRAND_WHATSAPP_DISPLAY} or reply to ${BRAND_SUPPORT_EMAIL}.`,
    ``,
    `Warm regards,`,
    `Brand Studio Atelier — Created by Waqas`,
  ].join('\n');
}

export function buildOrderGmailComposeUrl(order: OrderRecord): string {
  const clientEmail = order.shippingAddress.email.trim();
  const subject = `Brand Studio Order Confirmation — ${order.id}`;
  const body = buildOrderEmailText(order);
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: clientEmail,
    su: subject,
    body,
  });
  if (clientEmail.toLowerCase() !== BRAND_SUPPORT_EMAIL.toLowerCase()) {
    params.set('cc', BRAND_SUPPORT_EMAIL);
  }
  return `https://mail.google.com/mail/?${params.toString()}`;
}

export function buildOrderMailtoUrl(order: OrderRecord): string {
  const clientEmail = order.shippingAddress.email.trim();
  const subject = `Brand Studio Order Confirmation — ${order.id}`;
  const body = buildOrderEmailText(order);
  const ccPart =
    clientEmail.toLowerCase() !== BRAND_SUPPORT_EMAIL.toLowerCase()
      ? `&cc=${encodeURIComponent(BRAND_SUPPORT_EMAIL)}`
      : '';
  return `mailto:${encodeURIComponent(clientEmail)}?subject=${encodeURIComponent(subject)}${ccPart}&body=${encodeURIComponent(body)}`;
}

export function buildOrderInvoiceHtml(order: OrderRecord): string {
  const esc = (s: string) =>
    s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const addr = order.shippingAddress;
  const rows = order.items
    .map(
      (item) =>
        `<tr><td style="padding:10px 8px;border-bottom:1px solid #E4E4E7;">${esc(item.title)}<br/><small style="color:#52525B;">${esc(item.colorName)} · Size ${esc(item.size)} · Qty ${item.quantity}</small></td><td style="padding:10px 8px;border-bottom:1px solid #E4E4E7;text-align:right;font-family:monospace;">${esc(formatMoney(item.pricePkr * item.quantity, order.currency))}</td></tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"/><title>Brand Studio Invoice ${esc(order.id)}</title></head>
<body style="font-family:Georgia,serif;background:#FAFAF9;color:#141414;padding:32px;margin:0;">
  <div style="max-width:680px;margin:0 auto;background:#FFFFFF;border:1px solid #E4E4E7;padding:32px;">
    <div style="border-bottom:2px solid #0F3D2E;padding-bottom:16px;margin-bottom:24px;">
      <p style="margin:0;font-family:monospace;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#0F3D2E;">Brand Studio · Created by Waqas</p>
      <h1 style="margin:6px 0 0;font-size:26px;font-weight:normal;">Official Order Invoice — ${esc(order.id)}</h1>
      <p style="margin:4px 0 0;font-size:13px;color:#52525B;">Store Email: ${esc(BRAND_SUPPORT_EMAIL)} · WhatsApp: ${esc(BRAND_WHATSAPP_DISPLAY)}</p>
    </div>
    <p style="font-size:14px;line-height:1.6;">
      <strong>Client:</strong> ${esc(addr.firstName)} ${esc(addr.lastName)} (${esc(addr.email)})<br/>
      <strong>Phone:</strong> ${esc(addr.phone)}<br/>
      <strong>Address:</strong> ${esc(addr.address1)}, ${esc(addr.city)} ${esc(addr.postalCode)}, ${esc(addr.country)}<br/>
      <strong>Courier:</strong> ${esc(order.shippingMethod.label)} · <strong>Payment:</strong> ${esc(formatPaymentMethodLabel(order.paymentMethod))}
    </p>
    <table style="width:100%;border-collapse:collapse;margin:20px 0;font-size:14px;">
      <thead><tr><th style="text-align:left;padding:8px;border-bottom:1px solid #141414;">Suit</th><th style="text-align:right;padding:8px;border-bottom:1px solid #141414;">Amount</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p style="text-align:right;font-size:16px;font-weight:bold;margin-top:16px;">Total: ${esc(formatMoney(order.totalPkr, order.currency))}</p>
  </div>
</body>
</html>`;
}

export function buildWhatsAppRestockUrl(params: {
  product: Product;
  size: SizeCode;
  contact: string;
}): string {
  const lines = [
    `Assalam-o-Alaikum Brand Studio, please notify me when this suit restocks:`,
    `• Suit: ${params.product.title} (${params.product.sku})`,
    `• Requested Size: ${params.size}`,
    `• My Contact: ${params.contact}`,
  ];
  return `https://wa.me/${BRAND_WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildWhatsAppSupportUrl(message: string): string {
  return `https://wa.me/${BRAND_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

// ── Zod Validation Schemas ───────────────────────────────────────────────────

export const shippingAddressSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  firstName: z.string().trim().min(2, 'First name is required.'),
  lastName: z.string().trim().min(2, 'Last name is required.'),
  address1: z.string().trim().min(5, 'Street address is required.'),
  address2: z.string().trim().optional(),
  city: z.string().trim().min(2, 'City is required.'),
  postalCode: z.string().trim().min(3, 'Postal code is required.'),
  country: z.string().trim().min(2, 'Country / destination is required.'),
  phone: z.string().trim().min(7, 'WhatsApp / contact number is required.'),
});

export const customStitchingMeasurementsSchema = z.object({
  unit: z.enum(['inches', 'cm']),
  shirtLength: z.string().trim().min(1, 'Kameez length required.'),
  chest: z.string().trim().min(1, 'Chest measurement required.'),
  waist: z.string().trim().min(1, 'Waist measurement required.'),
  sleeveLength: z.string().trim().min(1, 'Sleeve length required.'),
  shalwarLength: z.string().trim().min(1, 'Shalwar length required.'),
  notes: z.string().trim().optional(),
});

export const adminNewProductSchema = z.object({
  title: z.string().trim().min(3, 'Enter a Shalwar Kameez title (min 3 characters).'),
  subtitle: z.string().trim().min(5, 'Enter a brief design subtitle.'),
  category: z.enum(['stitched', 'unstitched', 'festive', 'daily']),
  wearType: z.enum(['stitched', 'unstitched', 'festive-formal', 'daily-campus']),
  pieceType: z.enum(['3-piece', '2-piece']),
  fabric: z.enum([
    'Lawn',
    'Cambric',
    'Cotton Chikankari',
    'Khaddar',
    'Chiffon',
    'Organza',
    'Raw Silk',
    'Velvet',
  ]),
  occasion: z.enum([
    'Daily Casual',
    'University / Campus Edit',
    'Festive / Eid',
    'Wedding / Shaadi',
    'Winter Edit',
  ]),
  pricePkr: z.number().min(1000, 'Price must be at least Rs. 1,000.'),
  colorName: z.string().trim().min(2, 'Colorway name is required.'),
  colorHex: z.string().trim().regex(/^#[0-9A-Fa-f]{6}$/, 'Select a valid hex shade.'),
  material: z.string().trim().min(3, 'Fabric / craft note is required.'),
  imageSrc: z.string().trim().min(1, 'Upload or select a Shalwar Kameez photo.'),
  statusTag: z.enum(['', 'NEW', 'LIMITED', 'BESTSELLER', 'SOLD OUT']),
});

export type AdminNewProductInput = z.infer<typeof adminNewProductSchema>;

export function validateShippingAddress(input: ShippingAddress) {
  return shippingAddressSchema.safeParse(input);
}

export function createOrderId(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(6);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < bytes.length; i += 1) {
      suffix += alphabet[bytes[i] % alphabet.length];
    }
  } else {
    for (let i = 0; i < 6; i += 1) {
      suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
  }
  return `BS-${y}${m}${d}-${suffix}`;
}

function inferSeasonTag(fabric: FabricType): SeasonTag {
  if (fabric === 'Khaddar' || fabric === 'Velvet') return 'Winter Heavyweight';
  if (fabric === 'Lawn' || fabric === 'Cotton Chikankari') return 'Summer Breathable';
  return 'All-Season';
}

export function buildProductFromAdminInput(input: AdminNewProductInput): Product {
  const slugBase = input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const uid = Date.now().toString(36).slice(-4);
  const id = `bs-custom-${uid}`;
  const slug = `${slugBase}-${uid}`;
  const sku = `BS-C${uid.toUpperCase()}`;

  const department =
    input.wearType === 'unstitched'
      ? 'unstitched'
      : input.wearType === 'festive-formal'
        ? 'festive'
        : 'stitched';

  const isUnstitched = input.wearType === 'unstitched';
  const pieceLabel = input.pieceType === '3-piece' ? '3-Piece' : '2-Piece';

  return {
    id,
    slug,
    sku,
    title: input.title,
    subtitle: input.subtitle,
    pieceFabricSubtitle: `${pieceLabel} • ${input.fabric}`,
    category: input.category as CategorySlug,
    department,
    wearType: input.wearType,
    pieceType: input.pieceType,
    fabric: input.fabric,
    seasonTag: inferSeasonTag(input.fabric),
    occasion: input.occasion,
    pricePkr: Math.round(input.pricePkr),
    statusTag: input.statusTag === '' ? undefined : input.statusTag,
    isFeatured: true,
    isNewArrival: true,
    createdAt: new Date().toISOString().slice(0, 10),
    colorways: [
      {
        name: input.colorName,
        hex: input.colorHex,
        images: [
          {
            src: input.imageSrc,
            alt: `${input.title} in ${input.colorName}`,
            focalPoint: '50% 18%',
          },
        ],
      },
    ],
    sizes: isUnstitched
      ? ['UNSTITCHED', 'XS', 'S', 'M', 'L', 'XL']
      : ['XS', 'S', 'M', 'L', 'XL'],
    inventory: {
      XS: 4,
      S: 6,
      M: 8,
      L: 6,
      XL: 4,
      UNSTITCHED: isUnstitched ? 15 : 0,
    },
    material: input.material,
    composition: `${input.fabric} · Brand Studio Signature Craft`,
    origin: 'Crafted in Lahore, Pakistan',
    careInstructions: [
      'Dry clean recommended to preserve embroidery and dye finish',
      'Steam press on reverse side',
    ],
    fitNote: isUnstitched
      ? 'Supplied as generous unstitched fabric length with optional Standard or Custom Atelier Stitching.'
      : 'True to standard Pakistani Women’s Shalwar Kameez measurements.',
    modelInfo: 'Brand Studio Edition',
    editorialDescription: `${input.subtitle}. Published via Brand Studio in ${input.material}.`,
    highlights: [
      `${pieceLabel} Pakistani Women’s Shalwar Kameez`,
      `Fabric: ${input.fabric} · Occasion: ${input.occasion}`,
      'Available for Cash on Delivery across Pakistan & DHL Express worldwide',
    ],
    measurements: [
      { size: 'XS', chestCm: 88, waistCm: 76, hipCm: 96, shirtLengthCm: 109, shalwarLengthCm: 97 },
      { size: 'S', chestCm: 94, waistCm: 82, hipCm: 102, shirtLengthCm: 112, shalwarLengthCm: 99 },
      { size: 'M', chestCm: 100, waistCm: 88, hipCm: 108, shirtLengthCm: 114, shalwarLengthCm: 101 },
      { size: 'L', chestCm: 108, waistCm: 96, hipCm: 116, shirtLengthCm: 117, shalwarLengthCm: 102 },
      { size: 'XL', chestCm: 116, waistCm: 104, hipCm: 124, shirtLengthCm: 119, shalwarLengthCm: 104 },
    ],
    stitchingConfig: isUnstitched
      ? {
          standardFeePkr: 3200,
          customFeePkr: 4500,
          unstitchedLeadTime: 'Dispatches within 24 hours',
          stitchedLeadTime: 'Tailored & dispatched in 5–7 business days',
          fabricYardage: [
            `Embroidered ${input.fabric} Kameez: 3.0 Meters`,
            'Matching Dyed Shalwar: 2.5 Meters',
            ...(input.pieceType === '3-piece' ? ['Coordinating Dupatta: 2.5 Meters'] : []),
          ],
          yardageSpecs: {
            shirt: `3.0 Meters Embroidered ${input.fabric}`,
            shalwar: '2.5 Meters Dyed Matching Shalwar',
            dupatta:
              input.pieceType === '3-piece'
                ? '2.5 Meters Coordinating Dupatta'
                : 'Not Included (2-Piece Suit)',
          },
        }
      : undefined,
  };
}
