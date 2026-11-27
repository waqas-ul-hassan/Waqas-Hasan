import { MessageCircle } from 'lucide-react';
import { useStore } from '../store/useStore';
import {
  BRAND_WHATSAPP_DISPLAY,
  buildWhatsAppSupportUrl,
} from '../lib/commerce/engine';

export function FloatingWhatsAppButton() {
  const cartOpen = useStore((s) => s.cartOpen);
  const searchOpen = useStore((s) => s.searchOpen);
  const activeLookbookId = useStore((s) => s.activeLookbookId);

  if (cartOpen || searchOpen || activeLookbookId) return null;

  const href = buildWhatsAppSupportUrl(
    `Assalam-o-Alaikum Brand Studio! I'd like help choosing a Women's Shalwar Kameez.`
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`Chat with Brand Studio on WhatsApp (${BRAND_WHATSAPP_DISPLAY})`}
      data-testid="floating-whatsapp-btn"
      className="fixed bottom-5 right-5 z-30 h-11 px-4 bg-[#0F3D2E] text-white border border-white/15 shadow-[0_10px_28px_rgba(15,61,46,0.28)] hover:bg-[#16523F] transition-colors inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em]"
    >
      <MessageCircle className="w-4 h-4 shrink-0" />
      <span className="hidden sm:inline">WhatsApp Concierge</span>
    </a>
  );
}
