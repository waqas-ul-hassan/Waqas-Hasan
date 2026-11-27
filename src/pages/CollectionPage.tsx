import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import {
  COLLECTIONS,
  PIECE_TYPE_LABELS,
  WEAR_TYPE_LABELS,
} from '../lib/commerce/catalog';
import {
  filterAndSortProducts,
  formatMoney,
  getAvailableColors,
  parseFiltersFromSearchParams,
  serializeFiltersToSearchParams,
} from '../lib/commerce/engine';
import { useCatalog } from '../lib/commerce/useCatalog';
import { useStore } from '../store/useStore';
import { ProductCard } from '../components/ProductCard';
import type {
  FabricType,
  FilterState,
  OccasionType,
  PieceType,
  SizeCode,
  SortOption,
  WearType,
} from '../lib/commerce/types';

const WEAR_TYPE_OPTIONS: { value: WearType | 'all'; label: string }[] = [
  { value: 'all', label: 'All Shalwar Kameez' },
  { value: 'stitched', label: WEAR_TYPE_LABELS.stitched },
  { value: 'unstitched', label: WEAR_TYPE_LABELS.unstitched },
  { value: 'festive-formal', label: WEAR_TYPE_LABELS['festive-formal'] },
  { value: 'daily-campus', label: WEAR_TYPE_LABELS['daily-campus'] },
];

const PIECE_TYPE_OPTIONS: { value: PieceType | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: '3-piece', label: PIECE_TYPE_LABELS['3-piece'] },
  { value: '2-piece', label: PIECE_TYPE_LABELS['2-piece'] },
];

const FABRIC_OPTIONS: FabricType[] = [
  'Lawn',
  'Cambric',
  'Cotton Chikankari',
  'Khaddar',
  'Chiffon',
  'Organza',
  'Raw Silk',
  'Velvet',
];

const OCCASION_OPTIONS: (OccasionType | 'all')[] = [
  'all',
  'Festive / Eid',
  'Wedding / Shaadi',
  'University / Campus Edit',
  'Daily Casual',
  'Winter Edit',
];

const SIZE_OPTIONS: SizeCode[] = ['XS', 'S', 'M', 'L', 'XL', 'UNSTITCHED'];

const PRICE_CAPS = [
  { label: 'Any Price', value: undefined },
  { label: 'Under Rs. 10,000', value: 10000 },
  { label: 'Under Rs. 16,000', value: 16000 },
  { label: 'Under Rs. 25,000', value: 25000 },
];

export function CollectionPage() {
  const { slug } = useParams<{ slug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const catalog = useCatalog();
  const currency = useStore((s) => s.currency);
  const announcementDismissed = useStore((s) => s.announcementDismissed);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const collection =
    COLLECTIONS.find((c) => c.slug === (slug ?? 'all')) ?? COLLECTIONS[0];

  const defaults: Partial<FilterState> = {
    category: collection.categoryFilter ?? 'all',
    department: collection.departmentFilter ?? 'all',
    wearType: collection.wearTypeFilter ?? 'all',
    onlyNewArrivals: collection.onlyNewArrivals ?? false,
  };

  const filters = useMemo(
    () => parseFiltersFromSearchParams(searchParams, defaults),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [searchParams, slug]
  );

  const availableColors = useMemo(() => getAvailableColors(catalog), [catalog]);

  const filteredProducts = useMemo(
    () => filterAndSortProducts(catalog, filters),
    [catalog, filters]
  );

  const updateFilters = (patch: Partial<FilterState>) => {
    const next: FilterState = { ...filters, ...patch };
    const serialized = serializeFiltersToSearchParams(next);
    setSearchParams(serialized, { replace: true });
  };

  const toggleFabric = (fabric: FabricType) => {
    const exists = filters.fabrics.includes(fabric);
    updateFilters({
      fabrics: exists
        ? filters.fabrics.filter((f) => f !== fabric)
        : [...filters.fabrics, fabric],
    });
  };

  const toggleSize = (size: SizeCode) => {
    const exists = filters.sizes.includes(size);
    updateFilters({
      sizes: exists
        ? filters.sizes.filter((s) => s !== size)
        : [...filters.sizes, size],
    });
  };

  const toggleColor = (colorName: string) => {
    const exists = filters.colors.includes(colorName);
    updateFilters({
      colors: exists
        ? filters.colors.filter((c) => c !== colorName)
        : [...filters.colors, colorName],
    });
  };

  const clearAllFilters = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const activeFilterCount =
    (filters.wearType && filters.wearType !== (defaults.wearType ?? 'all') ? 1 : 0) +
    (filters.pieceType && filters.pieceType !== 'all' ? 1 : 0) +
    filters.fabrics.length +
    (filters.occasion && filters.occasion !== 'all' ? 1 : 0) +
    filters.sizes.length +
    filters.colors.length +
    (filters.maxPricePkr ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0) +
    (filters.query ? 1 : 0);

  const headerOffsetClass = announcementDismissed ? 'pt-[72px]' : 'pt-[108px]';

  const FilterPanelContent = (
    <div className="space-y-6">
      {/* Piece Type (3-Piece / 2-Piece Shalwar Kameez Only) */}
      <div className="space-y-2.5">
        <p className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-[#0F3D2E]">
          Piece Type
        </p>
        <div className="flex flex-col gap-1.5">
          {PIECE_TYPE_OPTIONS.map((opt) => {
            const active = (filters.pieceType ?? 'all') === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => updateFilters({ pieceType: opt.value })}
                className={`text-left px-3 py-2 text-[12.5px] border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0F3D2E] text-white border-[#0F3D2E] font-medium'
                    : 'bg-white text-[#52525B] border-[#E4E4E7] hover:border-[#0F3D2E] hover:text-[#141414]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Fabric */}
      <div className="space-y-2.5">
        <p className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-[#0F3D2E]">
          Fabric
        </p>
        <div className="flex flex-wrap gap-1.5">
          {FABRIC_OPTIONS.map((fab) => {
            const active = filters.fabrics.includes(fab);
            return (
              <button
                key={fab}
                type="button"
                onClick={() => toggleFabric(fab)}
                className={`px-2.5 py-1.5 text-[11.5px] border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                    : 'bg-white text-[#52525B] border-[#E4E4E7] hover:border-[#0F3D2E]'
                }`}
              >
                {fab}
              </button>
            );
          })}
        </div>
      </div>

      {/* Occasion */}
      <div className="space-y-2.5">
        <p className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-[#0F3D2E]">
          Occasion
        </p>
        <select
          value={filters.occasion ?? 'all'}
          onChange={(e) =>
            updateFilters({ occasion: e.target.value as OccasionType | 'all' })
          }
          className="w-full h-10 px-3 bg-white border border-[#E4E4E7] text-[12.5px] text-[#141414] focus:outline-none focus:border-[#0F3D2E]"
        >
          {OCCASION_OPTIONS.map((occ) => (
            <option key={occ} value={occ}>
              {occ === 'all' ? 'All Occasions' : occ}
            </option>
          ))}
        </select>
      </div>

      {/* Size */}
      <div className="space-y-2.5">
        <p className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-[#0F3D2E]">
          Size
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          {SIZE_OPTIONS.map((sz) => {
            const active = filters.sizes.includes(sz);
            return (
              <button
                key={sz}
                type="button"
                onClick={() => toggleSize(sz)}
                className={`h-9 text-[11px] font-mono border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                    : 'bg-white text-[#52525B] border-[#E4E4E7] hover:border-[#0F3D2E]'
                }`}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </div>

      {/* Color */}
      <div className="space-y-2.5">
        <p className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-[#0F3D2E]">
          Color Shade
        </p>
        <div className="flex flex-wrap gap-2">
          {availableColors.map((col) => {
            const active = filters.colors.includes(col.name);
            return (
              <button
                key={col.name}
                type="button"
                onClick={() => toggleColor(col.name)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 border text-[11px] transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#ECF3F0] border-[#0F3D2E] text-[#0F3D2E] font-medium'
                    : 'bg-white border-[#E4E4E7] text-[#52525B] hover:border-[#0F3D2E]'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                  style={{ backgroundColor: col.hex }}
                />
                {col.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Ceiling */}
      <div className="space-y-2.5">
        <p className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-[#0F3D2E]">
          Price Range
        </p>
        <div className="flex flex-col gap-1.5">
          {PRICE_CAPS.map((cap) => {
            const active = filters.maxPricePkr === cap.value;
            return (
              <button
                key={cap.label}
                type="button"
                onClick={() => updateFilters({ maxPricePkr: cap.value })}
                className={`text-left px-3 py-2 text-[12px] border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                    : 'bg-white text-[#52525B] border-[#E4E4E7] hover:border-[#0F3D2E]'
                }`}
              >
                {cap.value ? `Under ${formatMoney(cap.value, currency)}` : cap.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* In Stock Toggle */}
      <label className="flex items-center gap-2.5 text-[13px] text-[#141414] cursor-pointer pt-1">
        <input
          type="checkbox"
          checked={Boolean(filters.inStockOnly)}
          onChange={(e) => updateFilters({ inStockOnly: e.target.checked })}
          className="w-4 h-4 accent-[#0F3D2E]"
        />
        In Stock Only
      </label>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={clearAllFilters}
          className="w-full h-10 border border-[#141414] text-[#141414] text-[11px] font-medium uppercase tracking-[0.16em] hover:bg-[#141414] hover:text-white transition-colors cursor-pointer"
        >
          Reset All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className={`${headerOffsetClass} bg-[#FAFAF9] min-h-screen`}>
      {/* Collection Header */}
      <section className="bg-white border-b border-[#E4E4E7]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10 py-10 lg:py-12 space-y-5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.16em] text-[#71717A]"
          >
            <Link to="/" className="hover:text-[#0F3D2E]">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#0F3D2E]">{collection.title}</span>
          </nav>

          <div className="max-w-3xl space-y-2.5">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#0F3D2E]">
              {collection.subtitle}
            </p>
            <h1
              data-testid="collection-heading"
              className="font-serif text-[36px] sm:text-[46px] leading-[1.08] text-[#141414]"
            >
              {collection.title}
            </h1>
            <p className="text-[14.5px] leading-relaxed text-[#52525B]">
              {collection.editorialIntro}
            </p>
          </div>

          {/* Wear Type Quick Filter Tabs (Exact Labels) */}
          <div className="pt-2 flex flex-wrap items-center gap-2">
            {WEAR_TYPE_OPTIONS.map((opt) => {
              const active = (filters.wearType ?? 'all') === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => updateFilters({ wearType: opt.value })}
                  className={`h-9 px-4 text-[11px] font-medium uppercase tracking-[0.14em] border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                      : 'bg-[#FAFAF9] text-[#52525B] border-[#E4E4E7] hover:border-[#0F3D2E] hover:text-[#0F3D2E]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Filter Sidebar + Product Grid */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10 py-10">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-[#E4E4E7]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 h-9 px-3.5 bg-white border border-[#E4E4E7] text-[11px] font-medium uppercase tracking-[0.14em] text-[#141414] cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#0F3D2E]" />
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
            </button>
            <p className="text-[13px] text-[#52525B]">
              Showing{' '}
              <span className="font-mono font-medium text-[#141414]">
                {filteredProducts.length}
              </span>{' '}
              Women’s Shalwar Kameez
              {filters.query ? ` for “${filters.query}”` : ''}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <label
              htmlFor="collection-sort"
              className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#71717A]"
            >
              Sort:
            </label>
            <select
              id="collection-sort"
              value={filters.sort}
              onChange={(e) =>
                updateFilters({ sort: e.target.value as SortOption })
              }
              className="h-9 px-3 bg-white border border-[#E4E4E7] text-[12px] text-[#141414] focus:outline-none focus:border-[#0F3D2E]"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-[124px] p-6 bg-white border border-[#E4E4E7]">
              {FilterPanelContent}
            </div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            {filteredProducts.length === 0 ? (
              <div className="p-14 bg-white border border-[#E4E4E7] text-center space-y-4">
                <p className="font-serif text-[26px] text-[#141414]">
                  No Shalwar Kameez matched your current filters
                </p>
                <p className="text-[13.5px] text-[#52525B] max-w-md mx-auto">
                  Clear one or more filters to browse all Stitched, Unstitched, and
                  Festive Women’s Shalwar Kameez in stock.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="h-11 px-6 bg-[#0F3D2E] text-white text-[11px] font-medium uppercase tracking-[0.16em] hover:bg-[#16523F] transition-colors cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div
                data-testid="collection-product-grid"
                className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6"
              >
                {filteredProducts.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    priority={idx < 3}
                    index={idx}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter Women's Shalwar Kameez"
        >
          <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-[#141414]/45"
          />
          <div className="relative z-10 w-full max-w-[340px] bg-white h-full overflow-y-auto p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-4">
              <h2 className="font-serif text-[22px] text-[#141414]">Filter Suits</h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filters"
                className="p-1 text-[#52525B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanelContent}
          </div>
        </div>
      )}
    </div>
  );
}
