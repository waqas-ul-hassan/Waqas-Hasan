import { Link } from 'react-router-dom';
import { ArrowLeft, MessageCircle, Search, Truck } from 'lucide-react';
import { useStore } from '../store/useStore';
import {
  BRAND_WHATSAPP_DISPLAY,
  buildWhatsAppSupportUrl,
} from '../lib/commerce/engine';

export function NotFoundPage() {
  const announcementDismissed = useStore((s) => s.announcementDismissed);
  const setSearchOpen = useStore((s) => s.setSearchOpen);
  const headerOffsetClass = announcementDismissed ? 'pt-[72px]' : 'pt-[108px]';

  return (
    <div
      data-testid="not-found-page"
      className={`${headerOffsetClass} bg-[#FAFAF9] min-h-[82vh] flex items-center justify-center px-4 py-16`}
    >
      <div className="w-full max-w-xl bg-white border border-[#E4E4E7] p-8 sm:p-12 text-center space-y-6">
        <p className="inline-block px-3 py-1 bg-[#ECF3F0] border border-[#0F3D2E]/20 text-[10.5px] font-mono uppercase tracking-[0.22em] text-[#0F3D2E]">
          404 · Page Not Found
        </p>

        <h1 className="font-serif text-[36px] sm:text-[44px] leading-[1.08] text-[#141414]">
          This Ensemble Could Not Be Found.
        </h1>

        <p className="text-[14px] text-[#52525B] leading-relaxed max-w-md mx-auto">
          The page or Shalwar Kameez link you followed may have moved or sold out.
          Explore our latest Stitched, Unstitched, and Festive collections or search
          the catalog directly.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/collections"
            className="h-11 px-6 bg-[#0F3D2E] text-white text-[11px] font-medium uppercase tracking-[0.16em] hover:bg-[#16523F] transition-colors inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Shop Shalwar Kameez
          </Link>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="h-11 px-5 border border-[#141414] bg-white text-[#141414] hover:bg-[#141414] hover:text-white transition-colors text-[11px] font-medium uppercase tracking-[0.16em] inline-flex items-center gap-2 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            Search Catalog
          </button>
        </div>

        <div className="pt-5 border-t border-[#E4E4E7] flex flex-wrap items-center justify-center gap-5 text-[12px]">
          <Link
            to="/track-order"
            className="inline-flex items-center gap-1.5 text-[#52525B] hover:text-[#0F3D2E]"
          >
            <Truck className="w-3.5 h-3.5 text-[#0F3D2E]" />
            Track Your Order
          </Link>
          <a
            href={buildWhatsAppSupportUrl(
              'Assalam-o-Alaikum Brand Studio! I am looking for a specific Women’s Shalwar Kameez.'
            )}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-[#0F3D2E] font-medium hover:underline"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            WhatsApp Concierge ({BRAND_WHATSAPP_DISPLAY})
          </a>
        </div>
      </div>
    </div>
  );
}
