import { COLLECTIONS, LOOKBOOK_ENTRIES, PRODUCTS } from './catalog';
import type { CommerceProvider } from './types';

/**
 * Headless-ready commerce adapter.
 * Swap this provider implementation with a Medusa v2 or Saleor client
 * without modifying any storefront views or cart interactions.
 */
export const localCommerceProvider: CommerceProvider = {
  getProducts: () => PRODUCTS,
  getProductBySlug: (slug: string) => PRODUCTS.find((p) => p.slug === slug),
  getCollections: () => COLLECTIONS,
  getCollectionBySlug: (slug: string) => COLLECTIONS.find((c) => c.slug === slug),
  getLookbook: () => LOOKBOOK_ENTRIES,
};

export const commerce = localCommerceProvider;
