import { useMemo } from 'react';
import { commerce } from './provider';
import { buildEffectiveCatalog } from './engine';
import { useStore } from '../../store/useStore';
import type { Product } from './types';

/**
 * React hook returning the live storefront catalog merged with
 * Admin Studio price overrides, status edits, and uploaded garments.
 */
export function useCatalog(): Product[] {
  const customProducts = useStore((s) => s.customProducts);
  const priceOverrides = useStore((s) => s.priceOverrides);
  const statusOverrides = useStore((s) => s.statusOverrides);
  const deletedProductIds = useStore((s) => s.deletedProductIds);

  return useMemo(() => {
    const base = commerce.getProducts();
    return buildEffectiveCatalog(
      base,
      customProducts,
      priceOverrides,
      statusOverrides,
      deletedProductIds
    );
  }, [customProducts, priceOverrides, statusOverrides, deletedProductIds]);
}
