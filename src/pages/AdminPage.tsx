import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  ImagePlus,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { useCatalog } from '../lib/commerce/useCatalog';
import { useStore } from '../store/useStore';
import { ASSETS } from '../lib/commerce/catalog';
import {
  adminNewProductSchema,
  buildProductFromAdminInput,
  formatMoney,
} from '../lib/commerce/engine';
import type {
  CategorySlug,
  FabricType,
  OccasionType,
  PieceType,
  ProductStatusTag,
  WearType,
} from '../lib/commerce/types';

const IMAGE_PRESETS = [
  { label: 'Sage Lawn 3-Piece', src: ASSETS.sageLawnSk },
  { label: 'Navy Cambric 3-Piece', src: ASSETS.navyCambricSk },
  { label: 'Deep Teal Silk 3-Piece', src: ASSETS.deepTealSilkSk },
  { label: 'Dusty Rose Chikankari', src: ASSETS.dustyRoseChikankariSk },
  { label: 'Pearl Chiffon Festive', src: ASSETS.pearlChiffonSk },
  { label: 'Terracotta Khaddar', src: ASSETS.terracottaKhaddarSk },
];

export function AdminPage() {
  const catalog = useCatalog();
  const currency = useStore((s) => s.currency);
  const setProductPrice = useStore((s) => s.setProductPrice);
  const setProductStatus = useStore((s) => s.setProductStatus);
  const addCustomProduct = useStore((s) => s.addCustomProduct);
  const deleteProduct = useStore((s) => s.deleteProduct);
  const resetAdminOverrides = useStore((s) => s.resetAdminOverrides);
  const announcementDismissed = useStore((s) => s.announcementDismissed);

  const ADMIN_PIN = (import.meta.env.VITE_ADMIN_PIN as string | undefined)?.trim() || '2026';
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem('brand_studio_admin_unlocked') === '1';
    } catch {
      return false;
    }
  });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === ADMIN_PIN) {
      setUnlocked(true);
      setPinError('');
      setPinInput('');
      try {
        window.sessionStorage.setItem('brand_studio_admin_unlocked', '1');
      } catch {
        // ignore
      }
      return;
    }
    setPinError('Incorrect Admin Passcode. Please try again.');
  };

  const handleLock = () => {
    setUnlocked(false);
    try {
      window.sessionStorage.removeItem('brand_studio_admin_unlocked');
    } catch {
      // ignore
    }
  };

  // Upload New Women's Shalwar Kameez form state
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [wearType, setWearType] = useState<WearType>('stitched');
  const [pieceType, setPieceType] = useState<PieceType>('3-piece');
  const [fabric, setFabric] = useState<FabricType>('Lawn');
  const [occasion, setOccasion] = useState<OccasionType>('Festive / Eid');
  const [pricePkr, setPricePkr] = useState('14500');
  const [colorName, setColorName] = useState('Botanical Emerald');
  const [colorHex, setColorHex] = useState('#0F3D2E');
  const [material, setMaterial] = useState('100% Combed Egyptian Lawn with Organza Dupatta');
  const [statusTag, setStatusTag] = useState<'' | ProductStatusTag>('NEW');
  const [imageSrc, setImageSrc] = useState<string>(ASSETS.sageLawnSk);
  const [formError, setFormError] = useState('');

  const flashNotice = (msg: string) => {
    setSavedNotice(msg);
    window.setTimeout(() => setSavedNotice(null), 2600);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageSrc(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSavePrice = (productId: string, currentPrice: number) => {
    const raw = priceDrafts[productId];
    const parsed = Number(raw ?? currentPrice);
    if (Number.isNaN(parsed) || parsed < 500) return;
    setProductPrice(productId, parsed);
    flashNotice(`Updated price to ${formatMoney(parsed, 'PKR')}.`);
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const category: CategorySlug =
      wearType === 'unstitched'
        ? 'unstitched'
        : wearType === 'festive-formal'
          ? 'festive'
          : wearType === 'daily-campus'
            ? 'daily'
            : 'stitched';

    const parsed = adminNewProductSchema.safeParse({
      title,
      subtitle,
      category,
      wearType,
      pieceType,
      fabric,
      occasion,
      pricePkr: Number(pricePkr),
      colorName,
      colorHex,
      material,
      imageSrc,
      statusTag,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Please check all fields.');
      return;
    }

    setFormError('');
    const created = buildProductFromAdminInput(parsed.data);
    addCustomProduct(created);
    setTitle('');
    setSubtitle('');
    flashNotice(`Published “${created.title}” to the storefront!`);
  };

  const headerOffsetClass = announcementDismissed ? 'pt-[72px]' : 'pt-[108px]';

  if (!unlocked) {
    return (
      <div
        className={`${headerOffsetClass} bg-[#FAFAF9] min-h-screen flex items-center justify-center px-4 py-16`}
      >
        <div
          data-testid="admin-pin-gate"
          className="w-full max-w-md bg-white border border-[#E4E4E7] p-8 sm:p-10 space-y-6 shadow-sm"
        >
          <div className="flex flex-col items-center text-center space-y-3">
            <BrandMark size="sm" />
            <div className="w-11 h-11 bg-[#ECF3F0] border border-[#0F3D2E]/20 text-[#0F3D2E] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <p className="text-[10.5px] font-mono uppercase tracking-[0.2em] text-[#0F3D2E]">
                Private Storefront Access
              </p>
              <h1 className="font-serif text-[28px] text-[#141414]">
                Brand Studio Admin
              </h1>
              <p className="text-[13px] text-[#52525B]">
                Enter your Admin Passcode to manage Shalwar Kameez pricing,
                status tags, and new releases.
              </p>
            </div>
          </div>

          <form onSubmit={handleUnlock} className="space-y-4">
            <label className="space-y-1.5 block">
              <span className="text-[10.5px] font-mono uppercase tracking-[0.16em] text-[#52525B]">
                Admin Passcode / PIN
              </span>
              <input
                type="password"
                inputMode="numeric"
                autoComplete="off"
                required
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter PIN (default demo: 2026)"
                data-testid="admin-pin-input"
                className="w-full h-11 px-3.5 bg-[#FAFAF9] border border-[#E4E4E7] font-mono text-[14px] tracking-[0.2em] text-[#141414] placeholder:tracking-normal placeholder:font-sans focus:outline-none focus:border-[#0F3D2E]"
              />
            </label>

            {pinError && (
              <p className="text-[12px] text-[#B91C1C]" role="alert">
                {pinError}
              </p>
            )}

            <button
              type="submit"
              data-testid="admin-pin-submit"
              className="w-full h-11 bg-[#0F3D2E] text-white text-[11.5px] font-medium uppercase tracking-[0.18em] hover:bg-[#16523F] transition-colors cursor-pointer"
            >
              Unlock Admin Studio
            </button>
          </form>

          <div className="pt-3 border-t border-[#E4E4E7] text-center">
            <Link
              to="/"
              className="text-[11.5px] font-mono uppercase tracking-[0.14em] text-[#52525B] hover:text-[#0F3D2E]"
            >
              ← Return to Brand Studio Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${headerOffsetClass} bg-[#FAFAF9] min-h-screen`}>
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10 py-10 lg:py-14 space-y-10">
        {/* Top Studio Bar */}
        <div className="bg-white border border-[#E4E4E7] p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1.5">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#0F3D2E]">
              Brand Studio · Storefront Manager
            </p>
            <h1 className="font-serif text-[36px] text-[#141414]">
              Admin Studio — Women’s Shalwar Kameez
            </h1>
            <p className="text-[14px] text-[#52525B]">
              Update live prices, toggle status badges, or upload new Stitched &amp;
              Unstitched Women’s Shalwar Kameez directly to the catalog.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleLock}
              className="h-10 px-4 border border-[#E4E4E7] text-[#52525B] hover:border-[#141414] hover:text-[#141414] text-[11px] font-medium uppercase tracking-[0.14em] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Lock Studio
            </button>
            <button
              type="button"
              onClick={() => {
                resetAdminOverrides();
                setPriceDrafts({});
                flashNotice('Restored default catalog prices and items.');
              }}
              className="h-10 px-4 border border-[#E4E4E7] text-[#52525B] hover:border-[#141414] hover:text-[#141414] text-[11px] font-medium uppercase tracking-[0.14em] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Overrides
            </button>
            <Link
              to="/collections"
              className="h-10 px-5 bg-[#0F3D2E] text-white text-[11px] font-medium uppercase tracking-[0.15em] hover:bg-[#16523F] inline-flex items-center"
            >
              View Live Storefront →
            </Link>
          </div>
        </div>

        {savedNotice && (
          <div className="p-4 bg-[#ECF3F0] border border-[#0F3D2E]/30 text-[#0F3D2E] text-[13px] font-medium flex items-center gap-2">
            <Check className="w-4 h-4" />
            {savedNotice}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Upload New Shalwar Kameez Form */}
          <section className="lg:col-span-5 bg-white border border-[#E4E4E7] p-6 sm:p-8 space-y-5">
            <div className="border-b border-[#E4E4E7] pb-3">
              <p className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-[#0F3D2E]">
                Add To Catalog
              </p>
              <h2 className="font-serif text-[26px] text-[#141414] mt-0.5">
                Upload New Shalwar Kameez
              </h2>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-4">
              <label className="space-y-1 block">
                <span className="text-[11px] font-mono uppercase text-[#52525B]">
                  Suit Title *
                </span>
                <input
                  type="text"
                  required
                  placeholder="e.g. Amna Emerald Lawn 3-Piece Shalwar Kameez"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full h-10 px-3 bg-[#FAFAF9] border border-[#E4E4E7] text-[13px] focus:outline-none focus:border-[#0F3D2E]"
                />
              </label>

              <label className="space-y-1 block">
                <span className="text-[11px] font-mono uppercase text-[#52525B]">
                  Design Subtitle *
                </span>
                <input
                  type="text"
                  required
                  placeholder="e.g. Embroidered kameez with organza dupatta and shalwar"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="w-full h-10 px-3 bg-[#FAFAF9] border border-[#E4E4E7] text-[13px] focus:outline-none focus:border-[#0F3D2E]"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1 block">
                  <span className="text-[11px] font-mono uppercase text-[#52525B]">
                    Wear Type
                  </span>
                  <select
                    value={wearType}
                    onChange={(e) => setWearType(e.target.value as WearType)}
                    className="w-full h-10 px-2.5 bg-[#FAFAF9] border border-[#E4E4E7] text-[12.5px] focus:outline-none focus:border-[#0F3D2E]"
                  >
                    <option value="stitched">Stitched (Ready-to-Wear)</option>
                    <option value="unstitched">Unstitched</option>
                    <option value="festive-formal">Festive &amp; Formal</option>
                    <option value="daily-campus">Daily &amp; Campus</option>
                  </select>
                </label>

                <label className="space-y-1 block">
                  <span className="text-[11px] font-mono uppercase text-[#52525B]">
                    Piece Type
                  </span>
                  <select
                    value={pieceType}
                    onChange={(e) => setPieceType(e.target.value as PieceType)}
                    className="w-full h-10 px-2.5 bg-[#FAFAF9] border border-[#E4E4E7] text-[12.5px] focus:outline-none focus:border-[#0F3D2E]"
                  >
                    <option value="3-piece">3-Piece Shalwar Kameez</option>
                    <option value="2-piece">2-Piece Shalwar Kameez</option>
                  </select>
                </label>

                <label className="space-y-1 block">
                  <span className="text-[11px] font-mono uppercase text-[#52525B]">
                    Fabric
                  </span>
                  <select
                    value={fabric}
                    onChange={(e) => setFabric(e.target.value as FabricType)}
                    className="w-full h-10 px-2.5 bg-[#FAFAF9] border border-[#E4E4E7] text-[12.5px] focus:outline-none focus:border-[#0F3D2E]"
                  >
                    {[
                      'Lawn',
                      'Cambric',
                      'Cotton Chikankari',
                      'Khaddar',
                      'Chiffon',
                      'Organza',
                      'Raw Silk',
                      'Velvet',
                    ].map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 block">
                  <span className="text-[11px] font-mono uppercase text-[#52525B]">
                    Price (PKR) *
                  </span>
                  <input
                    type="number"
                    min={1000}
                    step={50}
                    required
                    value={pricePkr}
                    onChange={(e) => setPricePkr(e.target.value)}
                    className="w-full h-10 px-3 bg-[#FAFAF9] border border-[#E4E4E7] font-mono text-[13px] focus:outline-none focus:border-[#0F3D2E]"
                  />
                </label>

                <label className="space-y-1 block">
                  <span className="text-[11px] font-mono uppercase text-[#52525B]">
                    Occasion
                  </span>
                  <select
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value as OccasionType)}
                    className="w-full h-10 px-2.5 bg-[#FAFAF9] border border-[#E4E4E7] text-[12.5px] focus:outline-none focus:border-[#0F3D2E]"
                  >
                    <option value="Festive / Eid">Festive / Eid</option>
                    <option value="Wedding / Shaadi">Wedding / Shaadi</option>
                    <option value="University / Campus Edit">University / Campus Edit</option>
                    <option value="Daily Casual">Daily Casual</option>
                    <option value="Winter Edit">Winter Edit</option>
                  </select>
                </label>

                <label className="space-y-1 block">
                  <span className="text-[11px] font-mono uppercase text-[#52525B]">
                    Badge Tag
                  </span>
                  <select
                    value={statusTag}
                    onChange={(e) => setStatusTag(e.target.value as '' | ProductStatusTag)}
                    className="w-full h-10 px-2.5 bg-[#FAFAF9] border border-[#E4E4E7] text-[12.5px] focus:outline-none focus:border-[#0F3D2E]"
                  >
                    <option value="NEW">NEW</option>
                    <option value="BESTSELLER">BESTSELLER</option>
                    <option value="LIMITED">LIMITED</option>
                    <option value="">None</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <label className="col-span-2 space-y-1 block">
                  <span className="text-[11px] font-mono uppercase text-[#52525B]">
                    Shade Name
                  </span>
                  <input
                    type="text"
                    value={colorName}
                    onChange={(e) => setColorName(e.target.value)}
                    className="w-full h-10 px-3 bg-[#FAFAF9] border border-[#E4E4E7] text-[13px] focus:outline-none focus:border-[#0F3D2E]"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[11px] font-mono uppercase text-[#52525B]">
                    Swatch
                  </span>
                  <input
                    type="color"
                    value={colorHex}
                    onChange={(e) => setColorHex(e.target.value)}
                    className="w-full h-10 p-1 bg-[#FAFAF9] border border-[#E4E4E7] cursor-pointer"
                  />
                </label>
              </div>

              <label className="space-y-1 block">
                <span className="text-[11px] font-mono uppercase text-[#52525B]">
                  Fabric / Craft Note
                </span>
                <input
                  type="text"
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  className="w-full h-10 px-3 bg-[#FAFAF9] border border-[#E4E4E7] text-[13px] focus:outline-none focus:border-[#0F3D2E]"
                />
              </label>

              {/* Image Upload + Studio Presets */}
              <div className="space-y-2.5 pt-1">
                <span className="text-[11px] font-mono uppercase text-[#52525B] flex items-center gap-1.5">
                  <ImagePlus className="w-3.5 h-3.5 text-[#0F3D2E]" />
                  Shalwar Kameez Photo
                </span>

                <div className="flex items-center gap-4">
                  <img
                    src={imageSrc}
                    alt="Preview"
                    className="w-16 h-22 object-cover border border-[#E4E4E7] bg-[#F4F4F5] shrink-0"
                  />
                  <label className="flex-1 h-11 px-4 border border-dashed border-[#0F3D2E]/50 bg-[#ECF3F0]/60 text-[#0F3D2E] text-[11.5px] font-medium flex items-center justify-center gap-2 cursor-pointer hover:bg-[#ECF3F0]">
                    <Upload className="w-4 h-4" />
                    Upload Photo from Device
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setImageSrc(preset.src)}
                      className={`px-2 py-1.5 text-[10px] border truncate cursor-pointer ${
                        imageSrc === preset.src
                          ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                          : 'bg-[#FAFAF9] text-[#52525B] border-[#E4E4E7] hover:border-[#0F3D2E]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {formError && (
                <p className="text-[12px] text-[#B91C1C]">{formError}</p>
              )}

              <button
                type="submit"
                className="w-full h-11 bg-[#0F3D2E] text-white text-[11.5px] font-medium uppercase tracking-[0.16em] hover:bg-[#16523F] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Publish to Storefront
              </button>
            </form>
          </section>

          {/* Live Catalog Pricing & Status Table */}
          <section className="lg:col-span-7 bg-white border border-[#E4E4E7] p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
              <div>
                <p className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-[#0F3D2E]">
                  Live Inventory ({catalog.length} Suits)
                </p>
                <h2 className="font-serif text-[26px] text-[#141414] mt-0.5">
                  Set Prices &amp; Status Tags
                </h2>
              </div>
            </div>

            <div className="divide-y divide-[#E4E4E7]">
              {catalog.map((item) => (
                <div
                  key={item.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center gap-4"
                >
                  <div className="flex items-center gap-3.5 flex-1 min-w-0">
                    <img
                      src={item.colorways[0].images[0].src}
                      alt={item.title}
                      className="w-12 h-16 object-cover border border-[#E4E4E7] bg-[#F4F4F5] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-[10px] font-mono uppercase text-[#0F3D2E]">
                        {item.pieceFabricSubtitle}
                      </p>
                      <Link
                        to={`/product/${item.slug}`}
                        className="font-serif text-[16px] text-[#141414] hover:text-[#0F3D2E] line-clamp-1"
                      >
                        {item.title}
                      </Link>
                      <p className="text-[11px] font-mono text-[#71717A]">
                        Current: {formatMoney(item.pricePkr, currency)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      min={500}
                      step={50}
                      aria-label={`Price PKR for ${item.title}`}
                      value={priceDrafts[item.id] ?? String(item.pricePkr)}
                      onChange={(e) =>
                        setPriceDrafts((d) => ({ ...d, [item.id]: e.target.value }))
                      }
                      className="w-24 h-9 px-2.5 bg-[#FAFAF9] border border-[#E4E4E7] font-mono text-[12px] text-[#141414]"
                    />
                    <button
                      type="button"
                      onClick={() => handleSavePrice(item.id, item.pricePkr)}
                      className="h-9 px-3 bg-[#0F3D2E] text-white text-[10.5px] font-medium uppercase tracking-[0.12em] hover:bg-[#16523F] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Save className="w-3 h-3" /> Set
                    </button>

                    <select
                      aria-label={`Status tag for ${item.title}`}
                      value={item.statusTag ?? ''}
                      onChange={(e) => {
                        setProductStatus(
                          item.id,
                          e.target.value as ProductStatusTag | ''
                        );
                        flashNotice(`Updated badge for ${item.title}.`);
                      }}
                      className="h-9 px-2 bg-[#FAFAF9] border border-[#E4E4E7] text-[11px] font-mono text-[#141414]"
                    >
                      <option value="">No Tag</option>
                      <option value="NEW">NEW</option>
                      <option value="BESTSELLER">BESTSELLER</option>
                      <option value="LIMITED">LIMITED</option>
                      <option value="SOLD OUT">SOLD OUT</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => {
                        deleteProduct(item.id);
                        flashNotice(`Removed ${item.title} from storefront.`);
                      }}
                      aria-label={`Delete ${item.title}`}
                      className="h-9 w-9 border border-[#E4E4E7] text-[#71717A] hover:text-[#B91C1C] hover:border-[#B91C1C] flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
