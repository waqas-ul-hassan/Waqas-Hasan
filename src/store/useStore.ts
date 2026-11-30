import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { getStitchingFeePkr, getStitchingLeadTime } from '../lib/commerce/engine';
import type {
  CartItem,
  CurrencyCode,
  CustomStitchingMeasurements,
  OrderRecord,
  Product,
  ProductStatusTag,
  RestockAlertRecord,
  SizeCode,
  StitchingOption,
} from '../lib/commerce/types';

// Clean up any legacy pre-rebrand localStorage state (including any old test overrides)
if (typeof window !== 'undefined') {
  try {
    for (const legacyKey of [
      'rayan-cloth-center-store-v1',
      'rayan-cloth-center-store-v2',
      'rayan-cloth-center-store-v3',
      'rayan-cloth-center-store-v4',
    ]) {
      window.localStorage.removeItem(legacyKey);
    }
  } catch {
    // ignore storage access errors
  }
}

export interface AddToCartOptions {
  quantity?: number;
  stitchingOption?: StitchingOption;
  customMeasurements?: CustomStitchingMeasurements;
  openDrawer?: boolean;
}

interface StoreState {
  cart: CartItem[];
  promoCode: string | null;
  giftWrap: boolean;
  giftNote: string;
  wishlist: string[];
  wishlistTitle: string;
  recentlyViewed: string[];
  currency: CurrencyCode;
  orders: OrderRecord[];
  restockAlerts: RestockAlertRecord[];
  vipWhatsappPhone: string | null;
  announcementDismissed: boolean;

  // Admin Studio Catalog Management (persisted in localStorage)
  customProducts: Product[];
  priceOverrides: Record<string, number>;
  statusOverrides: Record<string, ProductStatusTag | ''>;
  deletedProductIds: string[];

  // Ephemeral UI overlays
  cartOpen: boolean;
  searchOpen: boolean;
  activeLookbookId: string | null;
  cartAnnouncement: string;

  addToCart: (
    product: Product,
    colorName: string,
    size: SizeCode,
    quantityOrOptions?: number | AddToCartOptions
  ) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  setPromoCode: (code: string | null) => void;
  setGiftWrap: (enabled: boolean) => void;
  setGiftNote: (note: string) => void;
  toggleWishlist: (slug: string) => void;
  setWishlistTitle: (title: string) => void;
  recordRecentlyViewed: (slug: string) => void;
  setCurrency: (currency: CurrencyCode) => void;
  saveOrder: (order: OrderRecord) => void;
  updateOrder: (orderId: string, patch: Partial<OrderRecord>) => void;
  confirmCodOrder: (orderId: string) => void;
  addRestockAlert: (alert: Omit<RestockAlertRecord, 'id' | 'createdAt'>) => void;
  setVipWhatsappPhone: (phone: string) => void;
  dismissAnnouncement: () => void;

  // Admin actions
  setProductPrice: (productId: string, pricePkr: number) => void;
  setProductStatus: (productId: string, status: ProductStatusTag | '') => void;
  addCustomProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  resetAdminOverrides: () => void;

  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setActiveLookbookId: (id: string | null) => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      cart: [],
      promoCode: null,
      giftWrap: false,
      giftNote: '',
      wishlist: [],
      wishlistTitle: 'My Brand Studio Wishlist',
      recentlyViewed: [],
      currency: 'PKR',
      orders: [],
      restockAlerts: [],
      vipWhatsappPhone: null,
      announcementDismissed: false,

      customProducts: [],
      priceOverrides: {},
      statusOverrides: {},
      deletedProductIds: [],

      cartOpen: false,
      searchOpen: false,
      activeLookbookId: null,
      cartAnnouncement: '',

      addToCart: (product, colorName, size, quantityOrOptions = 1) =>
        set((state) => {
          const opts: AddToCartOptions =
            typeof quantityOrOptions === 'number'
              ? { quantity: quantityOrOptions }
              : quantityOrOptions;

          const quantity = opts.quantity ?? 1;
          const stitchingOption: StitchingOption | undefined =
            product.wearType === 'unstitched'
              ? (opts.stitchingOption ?? 'unstitched')
              : undefined;
          const stitchingFeePkr = stitchingOption
            ? getStitchingFeePkr(product, stitchingOption)
            : 0;
          const unitPricePkr = product.pricePkr + stitchingFeePkr;
          const deliveryLeadTime = stitchingOption
            ? getStitchingLeadTime(product, stitchingOption)
            : undefined;

          const colorway =
            product.colorways.find((c) => c.name === colorName) ??
            product.colorways[0];

          const customSig = opts.customMeasurements
            ? `${opts.customMeasurements.unit}-${opts.customMeasurements.shirtLength}-${opts.customMeasurements.chest}-${opts.customMeasurements.waist}-${opts.customMeasurements.shalwarLength}`
            : '';
          const key = `${product.id}::${colorway.name}::${size}::${stitchingOption ?? 'rtw'}::${customSig}`;
          const existing = state.cart.find((item) => item.key === key);

          const nextCart = existing
            ? state.cart.map((item) =>
                item.key === key
                  ? {
                      ...item,
                      quantity: item.quantity + quantity,
                      pricePkr: unitPricePkr,
                    }
                  : item
              )
            : [
                ...state.cart,
                {
                  key,
                  productId: product.id,
                  slug: product.slug,
                  title: product.title,
                  category: product.category,
                  wearType: product.wearType,
                  pieceFabricSubtitle: product.pieceFabricSubtitle,
                  colorName: colorway.name,
                  colorHex: colorway.hex,
                  size,
                  pricePkr: unitPricePkr,
                  basePricePkr: product.pricePkr,
                  stitchingOption,
                  stitchingFeePkr,
                  customMeasurements: opts.customMeasurements,
                  deliveryLeadTime,
                  quantity,
                  image: colorway.images[0],
                },
              ];

          return {
            cart: nextCart,
            cartOpen: opts.openDrawer !== false,
            cartAnnouncement: `Added ${product.title} to your bag.`,
          };
        }),

      updateQuantity: (key, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              cart: state.cart.filter((item) => item.key !== key),
              cartAnnouncement: 'Removed item from your bag.',
            };
          }
          return {
            cart: state.cart.map((item) =>
              item.key === key
                ? { ...item, quantity: Math.min(10, quantity) }
                : item
            ),
            cartAnnouncement: `Updated item quantity to ${quantity}.`,
          };
        }),

      removeFromCart: (key) =>
        set((state) => ({
          cart: state.cart.filter((item) => item.key !== key),
          cartAnnouncement: 'Removed item from your bag.',
        })),

      clearCart: () =>
        set({
          cart: [],
          promoCode: null,
          giftWrap: false,
          giftNote: '',
          cartAnnouncement: 'Your shopping bag has been cleared.',
        }),

      setPromoCode: (code) =>
        set({
          promoCode: code ? code.trim().toUpperCase() : null,
        }),

      setGiftWrap: (enabled) =>
        set((state) => ({
          giftWrap: enabled,
          giftNote: enabled ? state.giftNote : '',
        })),

      setGiftNote: (note) => set({ giftNote: note.slice(0, 220) }),

      toggleWishlist: (slug) =>
        set((state) => {
          const exists = state.wishlist.includes(slug);
          return {
            wishlist: exists
              ? state.wishlist.filter((s) => s !== slug)
              : [slug, ...state.wishlist],
          };
        }),

      setWishlistTitle: (title) => set({ wishlistTitle: title }),

      recordRecentlyViewed: (slug) =>
        set((state) => {
          const next = [
            slug,
            ...state.recentlyViewed.filter((s) => s !== slug),
          ].slice(0, 6);
          return { recentlyViewed: next };
        }),

      setCurrency: (currency) => set({ currency }),

      saveOrder: (order) =>
        set((state) => ({
          orders: [order, ...state.orders].slice(0, 20),
        })),

      updateOrder: (orderId, patch) =>
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === orderId ? { ...o, ...patch } : o
          ),
        })),

      confirmCodOrder: (orderId) =>
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === orderId ? { ...o, codConfirmed: true } : o
          ),
        })),

      addRestockAlert: (alert) =>
        set((state) => ({
          restockAlerts: [
            {
              ...alert,
              id: `rst-${Date.now()}`,
              createdAt: new Date().toISOString(),
            },
            ...state.restockAlerts,
          ].slice(0, 50),
        })),

      setVipWhatsappPhone: (phone) => set({ vipWhatsappPhone: phone }),

      dismissAnnouncement: () => set({ announcementDismissed: true }),

      setProductPrice: (productId, pricePkr) =>
        set((state) => {
          const clean = Math.max(500, Math.round(pricePkr));
          return {
            priceOverrides: { ...state.priceOverrides, [productId]: clean },
            cart: state.cart.map((item) =>
              item.productId === productId
                ? {
                    ...item,
                    basePricePkr: clean,
                    pricePkr: clean + (item.stitchingFeePkr ?? 0),
                  }
                : item
            ),
          };
        }),

      setProductStatus: (productId, status) =>
        set((state) => ({
          statusOverrides: { ...state.statusOverrides, [productId]: status },
        })),

      addCustomProduct: (product) =>
        set((state) => ({
          customProducts: [product, ...state.customProducts],
        })),

      deleteProduct: (productId) =>
        set((state) => ({
          customProducts: state.customProducts.filter((p) => p.id !== productId),
          deletedProductIds: state.customProducts.some((p) => p.id === productId)
            ? state.deletedProductIds
            : [...state.deletedProductIds, productId],
        })),

      resetAdminOverrides: () =>
        set({
          customProducts: [],
          priceOverrides: {},
          statusOverrides: {},
          deletedProductIds: [],
        }),

      setCartOpen: (open) => set({ cartOpen: open }),
      setSearchOpen: (open) => set({ searchOpen: open }),
      setActiveLookbookId: (id) => set({ activeLookbookId: id }),
    }),
    {
      name: 'brand-studio-store-v5',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        cart: state.cart,
        promoCode: state.promoCode,
        giftWrap: state.giftWrap,
        giftNote: state.giftNote,
        wishlist: state.wishlist,
        wishlistTitle: state.wishlistTitle,
        recentlyViewed: state.recentlyViewed,
        currency: state.currency,
        orders: state.orders,
        restockAlerts: state.restockAlerts,
        vipWhatsappPhone: state.vipWhatsappPhone,
        announcementDismissed: state.announcementDismissed,
        customProducts: state.customProducts,
        priceOverrides: state.priceOverrides,
        statusOverrides: state.statusOverrides,
        deletedProductIds: state.deletedProductIds,
      }),
    }
  )
);
