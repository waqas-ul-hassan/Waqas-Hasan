import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import { applyPageMetadata, generateMetadata } from '../lib/seo/metadata';
import {
  ASSETS,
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
  { value: 'stitched', label: 'Ready to Wear (Stitched)' },
  { value: 'unstitched', label: 'Unstitched' },
  { value: 'festive-formal', label: 'Festive Silk & Formal' },
  { value: 'daily-campus', label: 'Daily & Campus' },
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

const STANDARD_SUBCATEGORY_BUBBLES: {
  id: string;
  label: string;
  wearType: WearType;
  image: string;
}[] = [
  {
    id: 'unstitched',
    label: 'Unstitched Suits',
    wearType: 'unstitched',
    image: ASSETS.lavenderOrganzaSk,
  },
  {
    id: 'stitched',
    label: 'Stitched Pret',
    wearType: 'stitched',
    image: ASSETS.sageLawnSk,
  },
  {
    id: 'festive',
    label: 'Festive Silk',
    wearType: 'festive-formal',
    image: ASSETS.deepTealSilkSk,
  },
  {
    id: 'daily',
    label: 'Daily Lawn & Cambric',
    wearType: 'daily-campus',
    image: ASSETS.powderBlueLawnSk,
  },
];

const SALE_SUBCATEGORY_BUBBLES: {
  id: string;
  label: string;
  minDiscount: number;
  image: string;
}[] = [
  {
    id: 'sale-30',
    label: 'Flat 30%',
    minDiscount: 30,
    image: ASSETS.navyCambricSk,
  },
  {
    id: 'sale-40',
    label: 'Flat 40%',
    minDiscount: 40,
    image: ASSETS.terracottaKhaddarSk,
  },
  {
    id: 'sale-50',
    label: 'Flat 50%',
    minDiscount: 50,
    image: ASSETS.jetBlackRawSilkSk,
  },
];

function GridColsIcon({ cols }: { cols: 1 | 2 | 3 | 4 }) {
  return (
    <span className="inline-flex items-center gap-[2px]" aria-hidden="true">
      {Array.from({ length: cols }).map((_, i) => (
        <span
          key={i}
          className={`${cols === 1 ? 'w-[10px]' : 'w-[3px]'} h-[14px] border border-current block`}
        />
      ))}
    </span>
  );
}

export function CollectionPage() {
  const { slug } = useParams<{ slug?: string }>();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const catalog = useCatalog();
  const currency = useStore((s) => s.currency);
  const announcementDismissed = useStore((s) => s.announcementDismissed);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [desktopCols, setDesktopCols] = useState<2 | 3 | 4>(4);
  const [mobileCols, setMobileCols] = useState<1 | 2>(2);

  const collection =
    COLLECTIONS.find((c) => c.slug === (slug ?? 'all')) ?? COLLECTIONS[0];
  const isSalePage = collection.slug === 'sale';
  const isWinterPage = collection.slug === 'winter';

  useEffect(() => {
    applyPageMetadata(
      generateMetadata({
        page: 'collection',
        pathname: location.pathname,
        collection,
      })
    );
  }, [location.pathname, collection]);

  const defaults: Partial<FilterState> = {
    category: collection.categoryFilter ?? 'all',
    department: collection.departmentFilter ?? 'all',
    wearType: collection.wearTypeFilter ?? 'all',
    onlyNewArrivals: collection.onlyNewArrivals ?? false,
    onlyWinter: collection.onlyWinter ?? false,
    onlySale: collection.onlySale ?? false,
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
    (filters.minDiscountPercent ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0) +
    (filters.query ? 1 : 0);

  const activeFilterChips: { id: string; label: string; onRemove: () => void }[] = [];
  if (
    filters.wearType &&
    filters.wearType !== (defaults.wearType ?? 'all') &&
    filters.wearType !== 'all'
  ) {
    activeFilterChips.push({
      id: `wear-${filters.wearType}`,
      label: WEAR_TYPE_LABELS[filters.wearType],
      onRemove: () => updateFilters({ wearType: defaults.wearType ?? 'all' }),
    });
  }
  if (filters.pieceType && filters.pieceType !== 'all') {
    activeFilterChips.push({
      id: `piece-${filters.pieceType}`,
      label: PIECE_TYPE_LABELS[filters.pieceType],
      onRemove: () => updateFilters({ pieceType: 'all' }),
    });
  }
  for (const fab of filters.fabrics) {
    activeFilterChips.push({
      id: `fabric-${fab}`,
      label: fab,
      onRemove: () => toggleFabric(fab),
    });
  }
  if (filters.occasion && filters.occasion !== 'all') {
    activeFilterChips.push({
      id: `occasion-${filters.occasion}`,
      label: filters.occasion,
      onRemove: () => updateFilters({ occasion: 'all' }),
    });
  }
  for (const sz of filters.sizes) {
    activeFilterChips.push({
      id: `size-${sz}`,
      label: `Size: ${sz}`,
      onRemove: () => toggleSize(sz),
    });
  }
  for (const col of filters.colors) {
    activeFilterChips.push({
      id: `color-${col}`,
      label: col,
      onRemove: () => toggleColor(col),
    });
  }
  if (filters.maxPricePkr) {
    activeFilterChips.push({
      id: 'max-price',
      label: `Under ${formatMoney(filters.maxPricePkr, currency)}`,
      onRemove: () => updateFilters({ maxPricePkr: undefined }),
    });
  }
  if (filters.minDiscountPercent) {
    activeFilterChips.push({
      id: 'discount-tier',
      label: `Flat ${filters.minDiscountPercent}%+ Off`,
      onRemove: () => updateFilters({ minDiscountPercent: undefined }),
    });
  }
  if (filters.inStockOnly) {
    activeFilterChips.push({
      id: 'in-stock',
      label: 'In Stock Only',
      onRemove: () => updateFilters({ inStockOnly: false }),
    });
  }
  if (filters.query) {
    activeFilterChips.push({
      id: 'query',
      label: `Search: “${filters.query}”`,
      onRemove: () => updateFilters({ query: '' }),
    });
  }

  const headerOffsetClass = announcementDismissed ? 'pt-[68px]' : 'pt-[100px]';

  // Flanking portraits for slim full-width campaign strip
  const stripLeftImg = isWinterPage
    ? ASSETS.terracottaKhaddarSk
    : isSalePage
      ? ASSETS.navyCambricSk
      : collection.slug === 'festive'
        ? ASSETS.deepTealSilkSk
        : collection.slug === 'unstitched'
          ? ASSETS.lavenderOrganzaSk
          : ASSETS.sageLawnSk;

  const stripRightImg = isWinterPage
    ? ASSETS.emeraldVelvetSk
    : isSalePage
      ? ASSETS.jetBlackRawSilkSk
      : collection.slug === 'festive'
        ? ASSETS.pearlChiffonSk
        : collection.slug === 'unstitched'
          ? ASSETS.ivoryChikankariSk
          : ASSETS.dustyRoseChikankariSk;

  // Responsive grid class driven by interactive mobile + desktop column switcher
  const gridColsClass = `${
    mobileCols === 1 ? 'grid-cols-1' : 'grid-cols-2'
  } ${
    desktopCols === 2
      ? 'md:grid-cols-2'
      : desktopCols === 3
        ? 'md:grid-cols-3'
        : 'md:grid-cols-3 lg:grid-cols-4'
  }`;

  return (
    <div className={`${headerOffsetClass} bg-white min-h-screen text-[#111111]`}>
      {/* 1. Clean Breadcrumbs */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-3.5">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-[12px] text-[#71717A]"
        >
          <Link to="/" className="hover:text-[#111111] transition-colors">
            Home
          </Link>
          <span aria-hidden="true">›</span>
          <span className="text-[#111111] font-medium">{collection.title}</span>
        </nav>
      </div>

      {/* 2. Slim Full-Width Campaign Strip Banner (148px–168px) Flanked by Cropped Model Portraits */}
      <section
        aria-label={`${collection.title} Banner`}
        className={`relative w-full h-[144px] sm:h-[164px] overflow-hidden ${
          isSalePage
            ? 'bg-white border-y border-[#E5E7EB] text-[#111111]'
            : isWinterPage
              ? 'bg-[#4E1621] text-white'
              : 'bg-[#0F3D2E] text-white'
        }`}
      >
        {/* Left Cropped Model Portrait */}
        <div className="hidden sm:block absolute left-0 inset-y-0 w-[180px] md:w-[240px] lg:w-[290px] overflow-hidden">
          <img
            src={stripLeftImg}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-[50%_15%]"
          />
          {!isSalePage && (
            <div
              className={`absolute inset-0 bg-gradient-to-r from-transparent ${
                isWinterPage ? 'to-[#4E1621]' : 'to-[#0F3D2E]'
              }`}
            />
          )}
        </div>

        {/* Right Cropped Model Portrait */}
        <div className="hidden sm:block absolute right-0 inset-y-0 w-[180px] md:w-[240px] lg:w-[290px] overflow-hidden">
          <img
            src={stripRightImg}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-[50%_15%]"
          />
          {!isSalePage && (
            <div
              className={`absolute inset-0 bg-gradient-to-l from-transparent ${
                isWinterPage ? 'to-[#4E1621]' : 'to-[#0F3D2E]'
              }`}
            />
          )}
        </div>

        {/* Centered Campaign Strip Typography */}
        <div className="relative z-10 h-full flex items-center justify-center px-6 text-center">
          {isSalePage ? (
            <div className="inline-flex items-center gap-4 sm:gap-6">
              <h1
                data-testid="collection-heading"
                className="font-sans text-[36px] sm:text-[50px] font-extrabold tracking-tight leading-none text-[#111111]"
              >
                SALE
              </h1>
              <span className="h-11 w-[1.5px] bg-[#111111]" aria-hidden="true" />
              <div className="text-left leading-tight">
                <p className="font-sans text-[18px] sm:text-[26px] font-extrabold tracking-tight text-[#111111]">
                  UP TO 50% OFF
                </p>
                <p className="font-sans text-[12px] sm:text-[15px] font-semibold tracking-[0.06em] uppercase text-[#111111]">
                  FURTHER REDUCTIONS
                </p>
              </div>
            </div>
          ) : isWinterPage ? (
            <h1
              data-testid="collection-heading"
              className="font-sans text-[28px] sm:text-[42px] tracking-[0.06em] uppercase leading-none text-white"
            >
              <span className="font-bold">WINTER</span>{' '}
              <span className="font-light">COLLECTION</span>
            </h1>
          ) : (
            <div className="space-y-1">
              <h1
                data-testid="collection-heading"
                className="font-sans text-[24px] sm:text-[36px] font-semibold tracking-[0.08em] uppercase leading-tight text-white"
              >
                {collection.title}
              </h1>
              <p className="text-[12px] sm:text-[13px] text-white/80 tracking-[0.04em]">
                {collection.subtitle}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 3. Centered Circular Sub-Category Thumbnail Bubbles (88px Circles) */}
      <section
        aria-label="Quick Sub-Category Filter"
        className="py-7 sm:py-9 bg-white"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="flex items-start justify-center gap-6 sm:gap-9 overflow-x-auto no-scrollbar pb-1">
            {isSalePage
              ? SALE_SUBCATEGORY_BUBBLES.map((bubble) => {
                  const active = filters.minDiscountPercent === bubble.minDiscount;
                  return (
                    <button
                      key={bubble.id}
                      type="button"
                      onClick={() =>
                        updateFilters({
                          minDiscountPercent: active ? undefined : bubble.minDiscount,
                        })
                      }
                      aria-pressed={active}
                      className="group flex flex-col items-center text-center shrink-0 w-[96px] cursor-pointer"
                    >
                      <div
                        className={`w-[88px] h-[88px] rounded-full overflow-hidden border-2 transition-all ${
                          active
                            ? 'border-[#E11D48] ring-2 ring-[#E11D48]/25'
                            : 'border-[#E5E7EB] group-hover:border-[#111111]'
                        }`}
                      >
                        <img
                          src={bubble.image}
                          alt={bubble.label}
                          className="w-full h-full object-cover object-[50%_18%] group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <span
                        className={`mt-2.5 text-[12px] leading-tight ${
                          active
                            ? 'font-semibold text-[#E11D48]'
                            : 'text-[#52525B] group-hover:text-[#111111]'
                        }`}
                      >
                        {bubble.label}
                      </span>
                    </button>
                  );
                })
              : STANDARD_SUBCATEGORY_BUBBLES.map((bubble) => {
                  const active = filters.wearType === bubble.wearType;
                  return (
                    <button
                      key={bubble.id}
                      type="button"
                      onClick={() =>
                        updateFilters({
                          wearType: active ? defaults.wearType ?? 'all' : bubble.wearType,
                        })
                      }
                      aria-pressed={active}
                      className="group flex flex-col items-center text-center shrink-0 w-[96px] cursor-pointer"
                    >
                      <div
                        className={`w-[88px] h-[88px] rounded-full overflow-hidden border-2 transition-all ${
                          active
                            ? 'border-[#0F3D2E] ring-2 ring-[#0F3D2E]/20'
                            : 'border-[#E5E7EB] group-hover:border-[#111111]'
                        }`}
                      >
                        <img
                          src={bubble.image}
                          alt={bubble.label}
                          className="w-full h-full object-cover object-[50%_18%] group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <span
                        className={`mt-2.5 text-[12px] leading-tight ${
                          active
                            ? 'font-semibold text-[#0F3D2E]'
                            : 'text-[#52525B] group-hover:text-[#111111]'
                        }`}
                      >
                        {bubble.label}
                      </span>
                    </button>
                  );
                })}
          </div>
        </div>
      </section>

      {/* 4. Horizontal Filter Bar + Interactive Grid View Switcher (Zero Left Sidebar) */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex flex-wrap items-center justify-between gap-3 py-4 mb-6 border-y border-[#E5E7EB]">
          {/* Left: Filter by button + Sort dropdown + live item count */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              data-testid="open-filter-drawer-btn"
              className="inline-flex items-center justify-between gap-6 h-10 px-4 bg-white border border-[#E5E7EB] rounded-md text-[13px] text-[#111111] hover:border-[#111111] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span className="inline-flex items-center gap-2">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#52525B]" />
                Filter by
                {activeFilterCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#0F3D2E] text-white text-[10px] font-medium">
                    {activeFilterCount}
                  </span>
                )}
              </span>
              <ChevronDown className="w-4 h-4 text-[#71717A]" />
            </button>

            <div className="relative inline-flex items-center">
              <label htmlFor="collection-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="collection-sort"
                value={filters.sort}
                onChange={(e) =>
                  updateFilters({ sort: e.target.value as SortOption })
                }
                className="appearance-none h-10 pl-4 pr-9 bg-white border border-[#E5E7EB] rounded-md text-[13px] text-[#111111] hover:border-[#111111] focus:outline-none focus:border-[#0F3D2E] cursor-pointer"
              >
                <option value="newest">New Arrival</option>
                <option value="featured">Recommended</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
              <ChevronDown className="w-4 h-4 text-[#71717A] pointer-events-none absolute right-3" />
            </div>

            <p
              data-testid="collection-item-count"
              className="text-[13px] text-[#52525B] tabular-nums pl-1"
            >
              {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
            </p>
          </div>

          {/* Right: Interactive Grid View Switcher (2/3/4-col desktop; 1/2-col mobile) */}
          <div className="flex items-center gap-1">
            {/* Mobile 1-col | 2-col */}
            <div
              role="group"
              aria-label="Mobile grid view"
              className="inline-flex md:hidden items-center gap-1"
            >
              {([1, 2] as const).map((cols) => (
                <button
                  key={cols}
                  type="button"
                  onClick={() => setMobileCols(cols)}
                  aria-pressed={mobileCols === cols}
                  aria-label={`${cols} column view`}
                  className={`w-9 h-9 rounded flex items-center justify-center transition-colors cursor-pointer ${
                    mobileCols === cols
                      ? 'text-[#111111] bg-[#F4F4F5]'
                      : 'text-[#A1A1AA] hover:text-[#111111]'
                  }`}
                >
                  <GridColsIcon cols={cols} />
                </button>
              ))}
            </div>

            {/* Desktop 2-col | 3-col | 4-col */}
            <div
              role="group"
              aria-label="Desktop grid view"
              className="hidden md:inline-flex items-center gap-1"
            >
              {([2, 3, 4] as const).map((cols) => (
                <button
                  key={cols}
                  type="button"
                  onClick={() => setDesktopCols(cols)}
                  aria-pressed={desktopCols === cols}
                  aria-label={`${cols} columns view`}
                  data-testid={`grid-cols-${cols}`}
                  className={`w-9 h-9 rounded flex items-center justify-center transition-colors cursor-pointer ${
                    desktopCols === cols
                      ? 'text-[#111111] bg-[#F4F4F5]'
                      : 'text-[#A1A1AA] hover:text-[#111111]'
                  }`}
                >
                  <GridColsIcon cols={cols} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Inline Active Filter Removal Bar */}
        {activeFilterChips.length > 0 && (
          <div
            data-testid="active-filter-bar"
            className="flex flex-wrap items-center gap-2 pb-6"
          >
            {activeFilterChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={chip.onRemove}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[#F4F4F5] text-[12px] text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
              >
                <span>{chip.label}</span>
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            ))}
            <button
              type="button"
              onClick={clearAllFilters}
              className="ml-1 text-[12px] font-medium text-[#52525B] underline underline-offset-4 hover:text-[#111111] cursor-pointer"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Full-Width Borderless Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 px-6 border border-[#E5E7EB] bg-white text-center space-y-4">
            <p className="font-sans text-[20px] font-semibold text-[#111111]">
              No Shalwar Kameez matched your current filters
            </p>
            <p className="text-[13.5px] text-[#52525B] max-w-md mx-auto">
              Clear one or more filters to browse all Stitched, Unstitched, and
              Festive Pakistani Women’s Shalwar Kameez in stock.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="h-10 px-6 bg-[#0F3D2E] text-white text-[12px] font-medium uppercase tracking-[0.14em] hover:bg-[#16523F] transition-colors cursor-pointer"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div
            data-testid="collection-product-grid"
            data-desktop-cols={desktopCols}
            className={`grid ${gridColsClass} gap-x-5 gap-y-10`}
          >
            {filteredProducts.map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                priority={idx < 4}
                index={idx}
              />
            ))}
          </div>
        )}
      </div>

      {/* Slide-Over Filter Drawer (Desktop & Mobile) */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Filter Women's Shalwar Kameez"
          data-testid="filter-drawer"
        >
          <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-black/40"
          />
          <div className="relative z-10 w-full max-w-[360px] bg-white h-full flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB]">
              <h2 className="font-sans text-[16px] font-semibold text-[#111111]">
                Filter by
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filters"
                className="p-1 text-[#52525B] hover:text-[#111111] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Wear Type */}
              <div className="space-y-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#111111]">
                  Wear Type
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {WEAR_TYPE_OPTIONS.map((opt) => {
                    const active = (filters.wearType ?? 'all') === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => updateFilters({ wearType: opt.value })}
                        className={`px-3 py-1.5 text-[12px] border rounded-md transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                            : 'bg-white text-[#52525B] border-[#E5E7EB] hover:border-[#111111]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Piece Type */}
              <div className="space-y-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#111111]">
                  Piece Type
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {PIECE_TYPE_OPTIONS.map((opt) => {
                    const active = (filters.pieceType ?? 'all') === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => updateFilters({ pieceType: opt.value })}
                        className={`px-3 py-1.5 text-[12px] border rounded-md transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                            : 'bg-white text-[#52525B] border-[#E5E7EB] hover:border-[#111111]'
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
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#111111]">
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
                        className={`px-3 py-1.5 text-[12px] border rounded-md transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                            : 'bg-white text-[#52525B] border-[#E5E7EB] hover:border-[#111111]'
                        }`}
                      >
                        {fab}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Size */}
              <div className="space-y-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#111111]">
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
                        className={`h-9 text-[12px] border rounded-md transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                            : 'bg-white text-[#52525B] border-[#E5E7EB] hover:border-[#111111]'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Occasion */}
              <div className="space-y-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#111111]">
                  Occasion
                </p>
                <select
                  value={filters.occasion ?? 'all'}
                  onChange={(e) =>
                    updateFilters({
                      occasion: e.target.value as OccasionType | 'all',
                    })
                  }
                  className="w-full h-10 px-3 bg-white border border-[#E5E7EB] rounded-md text-[13px] text-[#111111] focus:outline-none focus:border-[#0F3D2E]"
                >
                  {OCCASION_OPTIONS.map((occ) => (
                    <option key={occ} value={occ}>
                      {occ === 'all' ? 'All Occasions' : occ}
                    </option>
                  ))}
                </select>
              </div>

              {/* Color Shade */}
              <div className="space-y-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#111111]">
                  Color
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {availableColors.map((col) => {
                    const active = filters.colors.includes(col.name);
                    return (
                      <button
                        key={col.name}
                        type="button"
                        onClick={() => toggleColor(col.name)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 border rounded-md text-[12px] transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#ECF3F0] border-[#0F3D2E] text-[#0F3D2E] font-medium'
                            : 'bg-white border-[#E5E7EB] text-[#52525B] hover:border-[#111111]'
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
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#111111]">
                  Price
                </p>
                <div className="flex flex-col gap-1.5">
                  {PRICE_CAPS.map((cap) => {
                    const active = filters.maxPricePkr === cap.value;
                    return (
                      <button
                        key={cap.label}
                        type="button"
                        onClick={() => updateFilters({ maxPricePkr: cap.value })}
                        className={`text-left px-3 py-2 text-[12.5px] border rounded-md transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                            : 'bg-white text-[#52525B] border-[#E5E7EB] hover:border-[#111111]'
                        }`}
                      >
                        {cap.value
                          ? `Under ${formatMoney(cap.value, currency)}`
                          : cap.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* In Stock Toggle */}
              <label className="flex items-center gap-2.5 text-[13px] text-[#111111] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(filters.inStockOnly)}
                  onChange={(e) =>
                    updateFilters({ inStockOnly: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#0F3D2E]"
                />
                In Stock Only
              </label>
            </div>

            <div className="p-4 border-t border-[#E5E7EB] flex items-center gap-2">
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="h-11 px-4 border border-[#E5E7EB] text-[#111111] text-[12px] font-medium hover:border-[#111111] transition-colors cursor-pointer"
                >
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="flex-1 h-11 bg-[#0F3D2E] text-white text-[12px] font-medium uppercase tracking-[0.12em] hover:bg-[#16523F] transition-colors cursor-pointer"
              >
                View {filteredProducts.length} Items
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
