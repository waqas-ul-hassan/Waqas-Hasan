export type CurrencyCode = 'PKR' | 'USD' | 'GBP' | 'AED' | 'CAD';

export type CategorySlug = 'stitched' | 'unstitched' | 'festive' | 'daily';

export type Department = 'stitched' | 'unstitched' | 'festive';

export type WearType = 'stitched' | 'unstitched' | 'festive-formal' | 'daily-campus';

export type PieceType = '3-piece' | '2-piece';

export type SeasonTag = 'Summer Breathable' | 'All-Season' | 'Winter Heavyweight';

export type FabricType =
  | 'Lawn'
  | 'Cambric'
  | 'Cotton Chikankari'
  | 'Khaddar'
  | 'Chiffon'
  | 'Organza'
  | 'Raw Silk'
  | 'Velvet';

export type OccasionType =
  | 'Daily Casual'
  | 'University / Campus Edit'
  | 'Festive / Eid'
  | 'Wedding / Shaadi'
  | 'Winter Edit';

export type StitchingOption = 'unstitched' | 'standard-stitched' | 'custom-stitched';

export type SizeCode = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'UNSTITCHED';

export type ProductStatusTag = 'NEW' | 'LIMITED' | 'BESTSELLER' | 'SOLD OUT';

export interface ProductImage {
  src: string;
  alt: string;
  focalPoint?: string;
}

export interface ProductColorway {
  name: string;
  hex: string;
  images: ProductImage[];
}

export interface SizeMeasurement {
  size: SizeCode;
  chestCm: number;
  waistCm: number;
  hipCm: number;
  shirtLengthCm: number;
  shalwarLengthCm: number;
}

export interface YardageSpecs {
  shirt: string;
  shalwar: string;
  dupatta: string;
  lining?: string;
}

export interface StitchingConfig {
  standardFeePkr: number;
  customFeePkr: number;
  unstitchedLeadTime: string;
  stitchedLeadTime: string;
  fabricYardage: string[];
  yardageSpecs: YardageSpecs;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  title: string;
  subtitle: string;
  /** Compact metadata shown directly on cards (e.g., "3-Piece • Embroidered Lawn") */
  pieceFabricSubtitle: string;
  category: CategorySlug;
  department: Department;
  wearType: WearType;
  pieceType: PieceType;
  fabric: FabricType;
  seasonTag: SeasonTag;
  occasion: OccasionType;
  pricePkr: number;
  compareAtPkr?: number;
  statusTag?: ProductStatusTag;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  createdAt: string;
  colorways: ProductColorway[];
  sizes: SizeCode[];
  inventory: Record<SizeCode, number>;
  material: string;
  composition: string;
  origin: string;
  careInstructions: string[];
  fitNote: string;
  modelInfo: string;
  editorialDescription: string;
  highlights: string[];
  measurements: SizeMeasurement[];
  /** Present on unstitched Shalwar Kameez suits supporting Atelier Stitching */
  stitchingConfig?: StitchingConfig;
  /** Optional authentic customer reviews with height & fit tags */
  reviews?: ProductReview[];
}

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  sizeBought: SizeCode;
  heightLabel: string;
  fitFeedback: 'True to Size' | 'Slightly Relaxed' | 'Tailored Fit';
  comment: string;
  verified: boolean;
}

export interface Collection {
  slug: string;
  title: string;
  subtitle: string;
  editorialIntro: string;
  categoryFilter?: CategorySlug;
  departmentFilter?: Department;
  wearTypeFilter?: WearType;
  onlyNewArrivals?: boolean;
  onlyWinter?: boolean;
  onlySale?: boolean;
}

export interface LookbookEntry {
  id: string;
  handle: string;
  caption: string;
  season: string;
  image: ProductImage;
  productSlugs: string[];
}

export interface BrandStudioReelItem {
  id: string;
  productSlug: string;
  tag: string;
  title: string;
  subtitle: string;
  duration: string;
  /** Optional Higgsfield AI .mp4/.webm clip in /public/videos/ with graceful portrait fallback */
  videoSrc?: string;
  image: ProductImage;
  colorName: string;
}

export interface CustomStitchingMeasurements {
  unit: 'inches' | 'cm';
  shirtLength: string;
  chest: string;
  waist: string;
  sleeveLength: string;
  shalwarLength: string;
  notes?: string;
}

export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  title: string;
  category: CategorySlug;
  wearType: WearType;
  pieceFabricSubtitle: string;
  colorName: string;
  colorHex: string;
  size: SizeCode;
  /** Unit price including any stitching fee */
  pricePkr: number;
  basePricePkr: number;
  stitchingOption?: StitchingOption;
  stitchingFeePkr?: number;
  customMeasurements?: CustomStitchingMeasurements;
  deliveryLeadTime?: string;
  quantity: number;
  image: ProductImage;
}

export interface ShippingAddress {
  email: string;
  firstName: string;
  lastName: string;
  address1: string;
  address2?: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
}

export type ShippingMethodId =
  | 'pk-express'
  | 'pk-same-day'
  | 'intl-dhl'
  | 'intl-express';

export type PaymentMethodId = 'cod' | 'card' | 'wallet';

export interface ShippingMethod {
  id: ShippingMethodId;
  label: string;
  eta: string;
  costPkr: number;
  region: 'domestic' | 'international';
}

export interface RestockAlertRecord {
  id: string;
  productId: string;
  productTitle: string;
  size: SizeCode;
  contact: string;
  channel: 'whatsapp' | 'email';
  createdAt: string;
}

export type OrderTrackingStage = 1 | 2 | 3 | 4;

export interface OrderRecord {
  id: string;
  createdAt: string;
  currency: CurrencyCode;
  items: CartItem[];
  shippingAddress: ShippingAddress;
  shippingMethod: ShippingMethod;
  paymentMethod: PaymentMethodId;
  codConfirmed: boolean;
  promoCode?: string;
  giftWrap?: boolean;
  giftNote?: string;
  trackingStage?: OrderTrackingStage;
  courierCode?: string;
  subtotalPkr: number;
  bundleDiscountPkr: number;
  promoDiscountPkr: number;
  prepaidDiscountPkr: number;
  discountPkr: number;
  shippingPkr: number;
  totalPkr: number;
  freeGiftIncluded: boolean;
  emailSent?: boolean;
  emailRecipients?: string[];
  googleAccountEmail?: string;
  driveInvoiceUrl?: string;
  cloudTracked?: boolean;
}

export interface TrackingLookupResult {
  orderId: string;
  customerName: string;
  phone: string;
  destination: string;
  placedDate: string;
  etaLabel: string;
  courierLabel: string;
  trackingNumber: string;
  stage: OrderTrackingStage;
  itemsSummary: string[];
  giftWrap?: boolean;
  giftNote?: string;
}

export type SortOption =
  | 'featured'
  | 'newest'
  | 'price-asc'
  | 'price-desc';

export interface FilterState {
  category?: CategorySlug | 'all';
  department?: Department | 'all';
  wearType?: WearType | 'all';
  pieceType?: PieceType | 'all';
  fabrics: FabricType[];
  occasion?: OccasionType | 'all';
  sizes: SizeCode[];
  colors: string[];
  minPricePkr?: number;
  maxPricePkr?: number;
  onlyNewArrivals?: boolean;
  onlyWinter?: boolean;
  onlySale?: boolean;
  minDiscountPercent?: number;
  inStockOnly?: boolean;
  query?: string;
  sort: SortOption;
}

export interface CommerceProvider {
  getProducts: () => Product[];
  getProductBySlug: (slug: string) => Product | undefined;
  getCollections: () => Collection[];
  getCollectionBySlug: (slug: string) => Collection | undefined;
  getLookbook: () => LookbookEntry[];
}
