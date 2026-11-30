import { useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { useStore } from '../store/useStore';
import {
  BRAND_WHATSAPP_DISPLAY,
  buildWhatsAppSupportUrl,
} from '../lib/commerce/engine';

export function FloatingWhatsAppButton() {
  const location = useLocation();
  const cartOpen = useStore((s) => s.cartOpen);
  const searchOpen = useStore((s) => s.searchOpen);
  const activeLookbookId = useStore((s) => s.activeLookbookId);

  const isCheckoutOrOrder =
    location.pathname.startsWith('/checkout') ||
    location.pathname.startsWith('/order/');
  if (cartOpen || searchOpen || activeLookbookId || isCheckoutOrOrder) return null;

  const isPdp = location.pathname.startsWith('/product/');
  const href = buildWhatsAppSupportUrl(
    `Assalam-o-Alaikum Brand Studio! I'd like help choosing a Women's Shalwar Kameez.`
  );

  return (
    <div
      className={`group fixed right-5 z-30 ${
        isPdp ? 'bottom-[78px] lg:bottom-5' : 'bottom-5'
      }`}
    >
      {/* Clean hover tooltip — never overlaps page content at rest */}
      <span
        role="tooltip"
        className="pointer-events-none hidden sm:block absolute right-14 top-1/2 -translate-y-1/2 whitespace-nowrap bg-[#111111] text-white text-[11px] font-medium px-3 py-1.5 rounded-md opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-within:opacity-100 group-focus-within:translate-x-0 transition-all duration-200 shadow-md"
      >
        WhatsApp Concierge · {BRAND_WHATSAPP_DISPLAY}
      </span>

      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        aria-label={`Chat with Brand Studio on WhatsApp (${BRAND_WHATSAPP_DISPLAY})`}
        title={`WhatsApp Concierge (${BRAND_WHATSAPP_DISPLAY})`}
        data-testid="floating-whatsapp-btn"
        className="w-12 h-12 rounded-full bg-[#0F3D2E] text-white shadow-[0_8px_24px_rgba(15,61,46,0.28)] hover:bg-[#16523F] hover:scale-105 active:scale-95 transition-all duration-200 inline-flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D2E]"
      >
        <MessageCircle className="w-5 h-5" strokeWidth={1.75} />
      </a>
    </div>
  );
}
