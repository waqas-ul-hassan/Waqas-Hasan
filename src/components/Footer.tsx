import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ExternalLink, Lock, MessageCircle } from 'lucide-react';
import { useStore } from '../store/useStore';
import {
  BRAND_WHATSAPP_DISPLAY,
  buildWhatsAppSupportUrl,
} from '../lib/commerce/engine';
import { BRAND_FACEBOOK_URL } from '../lib/commerce/catalog';
import { BrandMark } from './BrandMark';

export function Footer() {
  const vipWhatsappPhone = useStore((s) => s.vipWhatsappPhone);
  const setVipWhatsappPhone = useStore((s) => s.setVipWhatsappPhone);
  const [phoneInput, setPhoneInput] = useState(vipWhatsappPhone ?? '');
  const [joined, setJoined] = useState(Boolean(vipWhatsappPhone));

  const handleVipSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneInput.trim().length < 7) return;
    setVipWhatsappPhone(phoneInput.trim());
    setJoined(true);
  };

  return (
    <footer className="bg-white border-t border-[#E4E4E7] text-[#141414]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-14 border-b border-[#E4E4E7]">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" aria-label="Brand Studio Home">
              <BrandMark size="md" />
            </Link>
            <p className="text-[14px] leading-relaxed text-[#52525B] max-w-sm">
              Dedicated exclusively to Pakistani Women’s Shalwar Kameez — stitched
              ready-to-wear, unstitched 3-piece suits with optional custom atelier
              tailoring, and festive formals shipped across Pakistan, UAE, UK, US &amp;
              Canada.
            </p>
            <div className="flex flex-col gap-2.5 pt-1">
              <a
                href={buildWhatsAppSupportUrl(
                  "Assalam-o-Alaikum Brand Studio, I'd love styling & sizing assistance for Women's Shalwar Kameez."
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.14em] text-[#0F3D2E] hover:text-[#16523F] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Concierge ({BRAND_WHATSAPP_DISPLAY})
              </a>
              <a
                href={BRAND_FACEBOOK_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.14em] text-[#52525B] hover:text-[#0F3D2E] transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Follow Brand Studio on Facebook
              </a>
            </div>
          </div>

          {/* Shop Links */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0F3D2E]">
              Shalwar Kameez
            </h3>
            <ul className="space-y-2.5 text-[13px] text-[#52525B]">
              <li>
                <Link to="/collections/new-arrivals" className="hover:text-[#0F3D2E] transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link to="/collections/stitched" className="hover:text-[#0F3D2E] transition-colors">
                  Stitched Shalwar Kameez
                </Link>
              </li>
              <li>
                <Link to="/collections/unstitched" className="hover:text-[#0F3D2E] transition-colors">
                  Unstitched Shalwar Kameez
                </Link>
              </li>
              <li>
                <Link to="/collections/festive" className="hover:text-[#0F3D2E] transition-colors">
                  Festive Shalwar Kameez
                </Link>
              </li>
              <li>
                <Link to="/collections/daily" className="hover:text-[#0F3D2E] transition-colors">
                  Daily &amp; Campus Edit
                </Link>
              </li>
            </ul>
          </div>

          {/* Client Care Links */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0F3D2E]">
              Client Services
            </h3>
            <ul className="space-y-2.5 text-[13px] text-[#52525B]">
              <li>
                <Link to="/track-order" className="hover:text-[#0F3D2E] transition-colors font-medium text-[#141414]">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link to="/collections/unstitched" className="hover:text-[#0F3D2E] transition-colors">
                  Custom Atelier Stitching
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-[#0F3D2E] transition-colors">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-[#0F3D2E] transition-colors">
                  Pakistan COD &amp; Worldwide DHL
                </Link>
              </li>
              <li>
                <a
                  href={BRAND_FACEBOOK_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#0F3D2E] transition-colors"
                >
                  Facebook Community
                </a>
              </li>
            </ul>
          </div>

          {/* VIP WhatsApp Drop Club */}
          <div className="lg:col-span-4 space-y-4">
            <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#0F3D2E]">
              VIP WhatsApp Drop List
            </p>
            <h3 className="font-serif text-[26px] leading-tight text-[#141414]">
              Early Access to Eid &amp; Seasonal Shalwar Kameez Drops
            </h3>
            <p className="text-[13px] text-[#52525B] leading-relaxed">
              Receive private lookbook previews on WhatsApp and unlock 10% off your
              next suit with code{' '}
              <span className="font-mono text-[#0F3D2E] font-medium">VIP10</span>.
            </p>

            {joined ? (
              <div className="p-4 bg-[#ECF3F0] border border-[#0F3D2E]/20 space-y-2">
                <div className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#0F3D2E] mt-0.5 shrink-0" />
                  <div className="text-[13px] text-[#141414]">
                    <p className="font-medium">You’re on the Brand Studio VIP Drop List.</p>
                    <p className="text-[#52525B] mt-0.5">
                      Use code <span className="font-mono font-semibold text-[#0F3D2E]">VIP10</span> at checkout for 10% off.
                    </p>
                  </div>
                </div>
                <a
                  href={buildWhatsAppSupportUrl(
                    `Assalam-o-Alaikum Brand Studio! Please add my number (${vipWhatsappPhone ?? phoneInput}) to the VIP Shalwar Kameez Drop list.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.14em] text-[#0F3D2E] hover:underline pl-6"
                >
                  Confirm on WhatsApp ({BRAND_WHATSAPP_DISPLAY}) →
                </a>
              </div>
            ) : (
              <form onSubmit={handleVipSubmit} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="tel"
                  required
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="+971 50 691 2556 or +92 300 ..."
                  aria-label="WhatsApp number for VIP Drop alerts"
                  className="flex-1 h-11 px-3.5 bg-[#FAFAF9] border border-[#E4E4E7] text-[13px] text-[#141414] placeholder:text-[#71717A] focus:outline-none focus:border-[#0F3D2E]"
                />
                <button
                  type="submit"
                  className="h-11 px-5 bg-[#0F3D2E] text-white text-[11px] font-medium uppercase tracking-[0.16em] hover:bg-[#16523F] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  Join VIP Drop
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Copyright & Created by Waqas Attribution + Subtle Admin Lock Icon */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-[#71717A]">
          <p>
            © 2026 Brand Studio ·{' '}
            <span className="text-[#141414] font-medium">Created by Waqas</span>
          </p>
          <div className="flex items-center gap-4">
            <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-center">
              Cash on Delivery (PK) · DHL Worldwide (UAE · UK · US · CA)
            </p>
            <Link
              to="/admin"
              aria-label="Studio Admin Access"
              title="Studio Admin Access"
              className="p-1.5 text-[#A1A1AA] hover:text-[#0F3D2E] transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
