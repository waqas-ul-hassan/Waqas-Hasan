import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Clock,
  ExternalLink,
  Lock,
  Mail,
  MessageCircle,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import {
  BRAND_SUPPORT_EMAIL,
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
    <footer className="bg-white border-t border-[#E5E7EB] text-[#111111]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#E5E7EB]">
          {/* Column 1: Brand Identity + Complete Contact & Atelier Hours */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" aria-label="Brand Studio Home">
              <BrandMark size="md" />
            </Link>
            <p className="text-[13.5px] leading-relaxed text-[#52525B] max-w-sm">
              100% Pakistani Women’s Shalwar Kameez — Stitched Ready-to-Wear,
              Unstitched 2-Piece &amp; 3-Piece suits with optional Lahore Custom
              Atelier Tailoring, shipped across Pakistan, UAE, UK, US &amp; Canada.
            </p>

            <div className="space-y-2 pt-1 text-[13px] text-[#111111]">
              <a
                href={buildWhatsAppSupportUrl(
                  "Assalam-o-Alaikum Brand Studio, I'd love styling & sizing assistance for Women's Shalwar Kameez."
                )}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 font-medium text-[#0F3D2E] hover:underline"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>WhatsApp Concierge: {BRAND_WHATSAPP_DISPLAY}</span>
              </a>
              <a
                href={`mailto:${BRAND_SUPPORT_EMAIL}`}
                className="flex items-center gap-2 text-[#52525B] hover:text-[#111111] transition-colors"
              >
                <Mail className="w-4 h-4 shrink-0 text-[#71717A]" />
                <span>{BRAND_SUPPORT_EMAIL}</span>
              </a>
              <a
                href={BRAND_FACEBOOK_URL}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-[#52525B] hover:text-[#0F3D2E] transition-colors"
              >
                <ExternalLink className="w-4 h-4 shrink-0 text-[#71717A]" />
                <span>Official Facebook Page</span>
              </a>
            </div>

            <div className="pt-2 space-y-1 text-[12px] text-[#71717A] border-t border-[#F4F4F5]">
              <p className="flex items-center gap-1.5 text-[#111111] font-medium">
                <Clock className="w-3.5 h-3.5 text-[#0F3D2E]" />
                Atelier &amp; Concierge Hours
              </p>
              <p>Lahore Atelier: Mon – Sat · 10:00 AM – 8:00 PM PKT</p>
              <p>UAE Concierge: Daily · 10:00 AM – 10:00 PM GST</p>
            </div>
          </div>

          {/* Column 2: Shop Shalwar Kameez */}
          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-[#111111]">
              Collections
            </h3>
            <ul className="space-y-2.5 text-[13px] text-[#52525B]">
              <li>
                <Link to="/collections/new-arrivals" className="hover:text-[#0F3D2E] transition-colors">
                  New In
                </Link>
              </li>
              <li>
                <Link to="/collections/festive" className="hover:text-[#0F3D2E] transition-colors">
                  Festive Edit
                </Link>
              </li>
              <li>
                <Link to="/collections/winter" className="hover:text-[#0F3D2E] transition-colors">
                  Winter Collection
                </Link>
              </li>
              <li>
                <Link to="/collections/stitched" className="hover:text-[#0F3D2E] transition-colors">
                  Ready to Wear
                </Link>
              </li>
              <li>
                <Link to="/collections/unstitched" className="hover:text-[#0F3D2E] transition-colors">
                  Unstitched Suits
                </Link>
              </li>
              <li>
                <Link to="/collections/sale" className="text-[#E11D48] hover:underline">
                  Sale — Up to 50% Off
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Policies & Client Care */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-[#111111]">
              Client Care &amp; Policies
            </h3>
            <ul className="space-y-2.5 text-[13px] text-[#52525B]">
              <li>
                <Link to="/track-order" className="font-medium text-[#111111] hover:text-[#0F3D2E] transition-colors">
                  Track Your Order (Live)
                </Link>
              </li>
              <li>
                <Link to="/policies/returns" className="hover:text-[#0F3D2E] transition-colors">
                  Return &amp; Exchange Policy
                </Link>
              </li>
              <li>
                <Link to="/policies/shipping" className="hover:text-[#0F3D2E] transition-colors">
                  Shipping &amp; Delivery Policy
                </Link>
              </li>
              <li>
                <Link to="/policies/privacy" className="hover:text-[#0F3D2E] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/policies/terms" className="hover:text-[#0F3D2E] transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-[#0F3D2E] transition-colors">
                  Saved Wishlist
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: VIP WhatsApp Drop Club */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-[#111111]">
              VIP WhatsApp Drops
            </h3>
            <p className="text-[13px] text-[#52525B] leading-relaxed">
              Early access to seasonal Shalwar Kameez launches plus 10% off with code{' '}
              <span className="font-mono text-[#0F3D2E] font-semibold">VIP10</span>.
            </p>

            {joined ? (
              <div className="p-3.5 bg-[#ECF3F0] border border-[#0F3D2E]/20 space-y-1.5">
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#0F3D2E] mt-0.5 shrink-0" />
                  <p className="text-[12.5px] text-[#111111]">
                    Added to VIP Drop List. Apply{' '}
                    <span className="font-mono font-semibold text-[#0F3D2E]">VIP10</span> at checkout.
                  </p>
                </div>
                <a
                  href={buildWhatsAppSupportUrl(
                    `Assalam-o-Alaikum Brand Studio! Please add my number (${vipWhatsappPhone ?? phoneInput}) to the VIP Shalwar Kameez Drop list.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block pl-6 text-[11px] font-medium text-[#0F3D2E] hover:underline"
                >
                  Confirm on WhatsApp →
                </a>
              </div>
            ) : (
              <form onSubmit={handleVipSubmit} className="space-y-2">
                <input
                  type="tel"
                  required
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="+971 50 691 2556 or +92 300 ..."
                  aria-label="WhatsApp number for VIP Drop alerts"
                  className="w-full h-10 px-3 bg-white border border-[#E5E7EB] text-[13px] text-[#111111] placeholder:text-[#71717A] focus:outline-none focus:border-[#0F3D2E]"
                />
                <button
                  type="submit"
                  className="w-full h-10 px-4 bg-[#0F3D2E] text-white text-[11.5px] font-medium uppercase tracking-[0.12em] hover:bg-[#16523F] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  Join VIP Drop
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Copyright & Created by Waqas Attribution + Subtle Admin Lock */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-[#71717A]">
          <p className="text-[#111111]">
            © 2026 Brand Studio · <span className="font-medium">Created by Waqas</span>
          </p>
          <div className="flex items-center gap-4">
            <p className="text-[11.5px] text-[#71717A] text-center">
              Cash on Delivery (Pakistan) · DHL Worldwide Express (UAE · UK · US · Canada)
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
