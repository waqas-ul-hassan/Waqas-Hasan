import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Heart, Share2 } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useCatalog } from '../lib/commerce/useCatalog';
import { ProductCard } from '../components/ProductCard';

export function WishlistPage() {
  const catalog = useCatalog();
  const wishlist = useStore((s) => s.wishlist);
  const wishlistTitle = useStore((s) => s.wishlistTitle);
  const setWishlistTitle = useStore((s) => s.setWishlistTitle);
  const announcementDismissed = useStore((s) => s.announcementDismissed);
  const [copied, setCopied] = useState(false);

  const savedProducts = wishlist
    .map((slug) => catalog.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const headerOffsetClass = announcementDismissed ? 'pt-[72px]' : 'pt-[108px]';

  return (
    <div className={`${headerOffsetClass} bg-[#FAFAF9] min-h-screen`}>
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10 py-12 space-y-8">
        <div className="bg-white border border-[#E4E4E7] p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 flex-1 max-w-xl">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#0F3D2E]">
              Saved Collection · Brand Studio
            </p>
            <input
              type="text"
              value={wishlistTitle}
              onChange={(e) => setWishlistTitle(e.target.value)}
              aria-label="Wishlist title"
              className="w-full font-serif text-[32px] sm:text-[40px] leading-tight text-[#141414] bg-transparent border-b border-transparent hover:border-[#E4E4E7] focus:border-[#0F3D2E] focus:outline-none pb-1"
            />
            <p className="text-[13.5px] text-[#52525B]">
              {savedProducts.length} saved Women’s Shalwar Kameez{' '}
              {savedProducts.length === 1 ? 'suit' : 'suits'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleShare}
            className="h-11 px-5 border border-[#0F3D2E] text-[#0F3D2E] hover:bg-[#0F3D2E] hover:text-white transition-colors text-[11px] font-medium uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
            {copied ? 'Link Copied' : 'Share Wishlist'}
          </button>
        </div>

        {savedProducts.length === 0 ? (
          <div className="bg-white border border-[#E4E4E7] p-14 text-center space-y-4">
            <div className="w-12 h-12 mx-auto bg-[#ECF3F0] text-[#0F3D2E] flex items-center justify-center">
              <Heart className="w-5 h-5" />
            </div>
            <h2 className="font-serif text-[28px] text-[#141414]">
              Your wishlist is empty
            </h2>
            <p className="text-[14px] text-[#52525B] max-w-md mx-auto">
              Tap the heart icon on any Stitched, Unstitched, or Festive Women’s Shalwar
              Kameez to shortlist your favorites for Eid, weddings, or daily wear.
            </p>
            <Link
              to="/collections"
              className="inline-flex items-center justify-center h-11 px-6 bg-[#0F3D2E] text-white text-[11.5px] font-medium uppercase tracking-[0.16em] hover:bg-[#16523F] transition-colors"
            >
              Explore Shalwar Kameez
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {savedProducts.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
