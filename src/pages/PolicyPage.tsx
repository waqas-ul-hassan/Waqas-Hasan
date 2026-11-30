import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import { useStore } from '../store/useStore';
import {
  BRAND_SUPPORT_EMAIL,
  BRAND_WHATSAPP_DISPLAY,
  buildWhatsAppSupportUrl,
} from '../lib/commerce/engine';
import { applyPageMetadata, generateMetadata } from '../lib/seo/metadata';

export type PolicySlug = 'returns' | 'shipping' | 'privacy' | 'terms';

interface PolicySection {
  heading: string;
  body: string[];
}

interface PolicyDocument {
  slug: PolicySlug;
  title: string;
  subtitle: string;
  updatedLabel: string;
  summary: string;
  sections: PolicySection[];
}

export const POLICY_DOCUMENTS: Record<PolicySlug, PolicyDocument> = {
  returns: {
    slug: 'returns',
    title: 'Return & Exchange Policy',
    subtitle: '30-Day Exchange Guarantee · Pakistani Women’s Shalwar Kameez',
    updatedLabel: 'Effective November 2026',
    summary:
      'Brand Studio offers a 30-day exchange on all eligible Ready-to-Wear and Unstitched Pakistani Women’s Shalwar Kameez suits in unused, unwashed condition with original tags attached.',
    sections: [
      {
        heading: '1. 30-Day Exchange Eligibility',
        body: [
          'Ready-to-Wear (Stitched) and Unstitched 2-Piece or 3-Piece Shalwar Kameez suits may be exchanged within 30 calendar days of delivery for a different size, an alternate design of equal or greater value, or Brand Studio store credit.',
          'All returned garments must be unworn, unwashed, unaltered, free from perfume or makeup marks, and returned with original Brand Studio hang tags, dupatta packaging, and invoice reference.',
        ],
      },
      {
        heading: '2. Unstitched Fabric Condition',
        body: [
          'Unstitched Shalwar Kameez sets must remain uncut, unwashed, and complete with all embroidered patches, sleeves, shalwar lengths, and coordinating dupatta.',
          'Once unstitched fabric has been cut, washed, or tailored outside Brand Studio, it is no longer eligible for exchange.',
        ],
      },
      {
        heading: '3. Custom Atelier Stitching Note',
        body: [
          'Suits ordered with Custom Atelier Stitching (tailored to your personal kameez length, chest, waist, sleeve, and shalwar measurements) are individually cut by our Lahore master tailors and are final sale unless an atelier stitching defect or measurement discrepancy occurred.',
          'If a custom-stitched garment arrives with a workmanship or measurement error, Brand Studio covers complimentary alteration or priority remake.',
        ],
      },
      {
        heading: '4. Sale & Clearance Items',
        body: [
          'Seasonal Sale items (30%–50% off) qualify for size exchange subject to stock availability or store credit within 14 days of delivery.',
        ],
      },
      {
        heading: '5. How to Request an Exchange',
        body: [
          `Message our Concierge on WhatsApp at ${BRAND_WHATSAPP_DISPLAY} or email ${BRAND_SUPPORT_EMAIL} with your unique Order ID (e.g., BS-YYYYMMDD-XXXXXX) and a photo of the sealed garment tag. Domestic exchange pickups are arranged within 48 hours.`,
        ],
      },
    ],
  },
  shipping: {
    slug: 'shipping',
    title: 'Shipping & Delivery Policy',
    subtitle: 'Pakistan Cash on Delivery & Worldwide DHL Express',
    updatedLabel: 'Effective November 2026',
    summary:
      'Complimentary Pakistan nationwide shipping on orders Rs. 5,000+, Cash on Delivery across Pakistan in 2–4 working days, and tracked DHL Express delivery to UAE, UK, US & Canada.',
    sections: [
      {
        heading: '1. Pakistan Nationwide Delivery (COD & Prepaid)',
        body: [
          'Standard Nationwide Express (TCS / Leopard): 2–4 working days across Lahore, Karachi, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, and all major Pakistani cities. Flat Rs. 350 — FREE on all orders of Rs. 5,000 or more.',
          'Same-Day Dispatch: Available in Lahore, Karachi, and Islamabad for Ready-to-Wear and Unstitched suits ordered before 2:00 PM PKT (Rs. 650).',
          'Cash on Delivery (COD) is available nationwide. Prepaid orders via Card or JazzCash/EasyPaisa automatically receive an extra 5% savings at checkout.',
        ],
      },
      {
        heading: '2. Worldwide DHL Express (UAE, UK, US & Canada)',
        body: [
          'DHL Worldwide Express delivers tracked doorstep parcels to Dubai, Abu Dhabi, Sharjah, London, Manchester, Birmingham, New York, Houston, Toronto, and worldwide destinations within 5–8 business days (Rs. 5,800 — FREE on international orders Rs. 35,000+).',
          'Priority Festive Air Dispatch (3–5 business days) is available for Eid, Nikkah, and wedding deadlines (Rs. 8,500).',
        ],
      },
      {
        heading: '3. Atelier Custom Stitching Dispatch Timeline',
        body: [
          'Ready-to-Wear and Unstitched suits dispatch within 24 hours of order verification. Orders with Standard or Custom Atelier Stitching are hand-tailored, pressed, and dispatched within 5–7 business days (6–8 business days for velvet formal suits).',
        ],
      },
      {
        heading: '4. Order Tracking & Customs',
        body: [
          'Every confirmed order receives a unique Brand Studio Order ID and courier AWB number trackable anytime on our Track Order page. International customs duties or local VAT, where applicable by destination country, remain the responsibility of the recipient.',
        ],
      },
    ],
  },
  privacy: {
    slug: 'privacy',
    title: 'Privacy Policy',
    subtitle: 'Client Data Protection & Consent Controls',
    updatedLabel: 'Effective November 2026',
    summary:
      'Brand Studio collects only the delivery, measurement, and communication information needed to tailor, confirm, and ship your Women’s Shalwar Kameez orders.',
    sections: [
      {
        heading: '1. Information We Collect',
        body: [
          'When you place an order, we collect your name, email address, WhatsApp/contact phone number, delivery address, and optional custom tailoring measurements.',
          'Shopping bag items, currency preferences, wishlist saves, and recently viewed suits are stored locally in your browser so your session stays seamless.',
        ],
      },
      {
        heading: '2. WhatsApp & Optional Email Confirmation',
        body: [
          `Order checkout details may be shared directly with our official WhatsApp Concierge (${BRAND_WHATSAPP_DISPLAY}) and Brand Studio order desk (${BRAND_SUPPORT_EMAIL}) at your explicit action to verify COD delivery or international DHL dispatch.`,
          'If you sign in optionally with Google during checkout, we only read your basic name and email to pre-fill delivery fields. We never store your Google access tokens in browser storage or access your inbox without your explicit per-action confirmation.',
        ],
      },
      {
        heading: '3. Analytics & Cookie Preferences',
        body: [
          'Analytics tracking remains disabled by default until you explicitly accept via our cookie preference banner. You may decline non-essential cookies at any time without affecting browsing, cart, or checkout functionality.',
        ],
      },
      {
        heading: '4. Zero Third-Party Data Selling',
        body: [
          'Brand Studio never sells, rents, or trades customer phone numbers, addresses, or measurement profiles to third-party marketers. Data is shared strictly with our fulfillment couriers (TCS, Leopard, DHL Express) to deliver your parcel.',
        ],
      },
    ],
  },
  terms: {
    slug: 'terms',
    title: 'Terms of Service',
    subtitle: 'Brand Studio Storefront & Atelier Ordering Terms',
    updatedLabel: 'Effective November 2026',
    summary:
      'Governing terms for shopping Ready-to-Wear and Unstitched Pakistani Women’s Shalwar Kameez with Brand Studio (Created by Waqas).',
    sections: [
      {
        heading: '1. Product Authenticity & Colour Representation',
        body: [
          'Every garment sold on Brand Studio is an original Pakistani Women’s Shalwar Kameez curated by Brand Studio. While we photograph every suit in balanced daylight, slight tonal variation may occur depending on screen calibration and natural hand-dyed textile batches.',
        ],
      },
      {
        heading: '2. Pricing, Currencies & Promotions',
        body: [
          'Base pricing is denominated in Pakistani Rupees (PKR). Displayed USD, GBP, AED, and CAD equivalents provide transparent diaspora reference pricing at current studio exchange rates.',
          'Promo codes (BRAND10, EID10, VIP10, PREPAID5) and the automatic 10% Unstitched 2+ Suit Bundle discount apply cleanly at checkout as displayed in your order summary.',
        ],
      },
      {
        heading: '3. Order Confirmation & COD Verification',
        body: [
          'Cash on Delivery orders are confirmed via WhatsApp or phone verification prior to dispatch to protect against erroneous addresses. Brand Studio reserves the right to cancel unverified COD orders after 72 hours.',
        ],
      },
      {
        heading: '4. Intellectual Property & Contact',
        body: [
          `All Brand Studio designs, product photography, editorial copy, and the BS Brand Studio mark remain the property of Brand Studio (Created by Waqas). For any inquiries regarding these terms, contact ${BRAND_SUPPORT_EMAIL} or WhatsApp ${BRAND_WHATSAPP_DISPLAY}.`,
        ],
      },
    ],
  },
};

const POLICY_NAV: { slug: PolicySlug; label: string }[] = [
  { slug: 'returns', label: 'Return & Exchange' },
  { slug: 'shipping', label: 'Shipping & Delivery' },
  { slug: 'privacy', label: 'Privacy Policy' },
  { slug: 'terms', label: 'Terms of Service' },
];

export function PolicyPage() {
  const { policySlug } = useParams<{ policySlug?: string }>();
  const announcementDismissed = useStore((s) => s.announcementDismissed);

  const key: PolicySlug =
    policySlug && policySlug in POLICY_DOCUMENTS
      ? (policySlug as PolicySlug)
      : 'returns';
  const doc = POLICY_DOCUMENTS[key];

  useEffect(() => {
    applyPageMetadata(
      generateMetadata({
        page: 'policy',
        pathname: `/policies/${doc.slug}`,
        policyTitle: doc.title,
        policyDescription: doc.summary,
      })
    );
  }, [doc]);

  const headerOffsetClass = announcementDismissed ? 'pt-[68px]' : 'pt-[100px]';

  return (
    <div className={`${headerOffsetClass} bg-white min-h-screen text-[#111111]`}>
      <div className="mx-auto max-w-[1040px] px-4 sm:px-8 py-10 lg:py-14">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-[12px] text-[#71717A] mb-8"
        >
          <Link to="/" className="hover:text-[#111111] transition-colors">
            Home
          </Link>
          <span>›</span>
          <span className="text-[#111111] font-medium">{doc.title}</span>
        </nav>

        {/* Policy Switcher Tabs */}
        <div className="flex flex-wrap gap-2 pb-8 mb-8 border-b border-[#E5E7EB]">
          {POLICY_NAV.map((item) => {
            const active = item.slug === doc.slug;
            return (
              <Link
                key={item.slug}
                to={`/policies/${item.slug}`}
                className={`px-4 py-2 text-[12px] font-medium border transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                    : 'bg-white text-[#52525B] border-[#E5E7EB] hover:border-[#111111] hover:text-[#111111]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Document Header */}
        <header className="space-y-3 pb-8 border-b border-[#E5E7EB]">
          <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#0F3D2E]">
            Brand Studio Client Care · {doc.updatedLabel}
          </p>
          <h1
            data-testid="policy-heading"
            className="font-serif text-[34px] sm:text-[44px] leading-[1.08] text-[#111111]"
          >
            {doc.title}
          </h1>
          <p className="text-[15px] text-[#52525B] leading-relaxed max-w-2xl">
            {doc.summary}
          </p>
        </header>

        {/* Sections */}
        <div className="py-10 space-y-8">
          {doc.sections.map((section) => (
            <section key={section.heading} className="space-y-3">
              <h2 className="font-sans text-[16px] font-semibold text-[#111111]">
                {section.heading}
              </h2>
              <div className="space-y-2.5 text-[14.5px] leading-[1.7] text-[#52525B]">
                {section.body.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Concierge Action Footer */}
        <div className="pt-8 border-t border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Link
            to="/collections"
            className="inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.14em] text-[#111111] hover:text-[#0F3D2E] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Continue Shopping Shalwar Kameez
          </Link>
          <a
            href={buildWhatsAppSupportUrl(
              `Assalam-o-Alaikum Brand Studio! I have a question regarding your ${doc.title}.`
            )}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 h-11 px-6 bg-[#0F3D2E] text-white text-[12px] font-medium uppercase tracking-[0.14em] hover:bg-[#16523F] transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Ask Concierge ({BRAND_WHATSAPP_DISPLAY})
          </a>
        </div>
      </div>
    </div>
  );
}
