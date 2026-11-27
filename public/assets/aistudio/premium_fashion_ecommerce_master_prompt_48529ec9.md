# MASTER PROMPT — PRODUCTION-GRADE PREMIUM FASHION E-COMMERCE WEBSITE

> **How to use this prompt:** Paste everything below into your AI coding agent (Cursor, Claude Code, Windsurf, Antigravity, etc.) alongside your reference image (optional) and fill in the quick brief block if you already have a brand name or aesthetic direction. If left blank, the agent will invent an original luxury/editorial label aligned to your reference image.

---

## 0. PROJECT BRIEF (OPTIONAL USER INPUTS)

- **Brand Name:** `[Leave blank to generate an original, memorable name]`
- **Category / Positioning:** `[e.g., Contemporary Quiet Luxury / Technical Streetwear / Artisanal Denim / Minimalist Tailoring]`
- **Target Currency & Region:** `[Default: USD ($) with EU/UK/US size conversion]`
- **Reference Image:** `[Attached / Not provided — if not provided, follow COS + Aesop + KITH editorial minimalism]`

---

## 1. ROLE & MISSION

Act as a **principal creative director, staff UI/UX designer, luxury fashion brand strategist, e-commerce architect, and staff full-stack TypeScript engineer**.

Your mission is to architect, design, and build a **real-world, production-grade fashion e-commerce storefront** that combines Awwwards-level editorial art direction with [Baymard Institute apparel UX standards](https://baymard.com/research-articles/apparel-5-best-practices), sub-second navigation, tasteful motion, and complete, bug-free shopping interactions.

Do not stop at wireframes, static mockups, or architectural plans. **Build, run, visually inspect, and refine the complete working application in the development environment.**

---

## 2. REFERENCE IMAGE & DESIGN SYSTEM EXTRACTION

If a reference image is provided, inspect it thoroughly before writing a single line of code:
- **Deconstruct visual DNA:** Grid proportions, whitespace density, typographic pairing (editorial serif vs. geometric/grotesk sans), color temperature, hairline border weights, corner radii (prefer sharp `0px–2px` luxury framing unless the reference dictates soft pills), and photography art direction (lighting, framing, aspect ratio).
- **Translate into tokens:** Codify the extracted aesthetic into Tailwind CSS v4 `@theme` design tokens (`--color-*`, `--font-*`, `--spacing-*`, `--ease-*`) so every route shares one cohesive visual language.
- **Elevate, don't clone:** Use the reference as an art-direction anchor, improving hierarchy, contrast (WCAG 2.2 AA `>= 4.5:1`), and e-commerce usability wherever needed.

---

## 3. INDUSTRY RESEARCH & VERIFIED OPEN-SOURCE FOUNDATIONS

Before scaffolding, ground architecture and UX decisions in current industry leaders and verified documentation:

- **Storefront Benchmarks (Study patterns, never copy brand IP):**
  - *Editorial minimalism & proportion:* COS, Aesop, Bottega Veneta
  - *Drop culture, lookbooks & navigation:* KITH, Aimé Leon Dore, SSENSE
  - *High-conversion apparel UX & merchandising:* Nike, Gymshark, SKIMS, Bellroy, Hiut Denim
- **Verified Headless Commerce & UI References:**
  - [medusajs/dtc-starter](https://github.com/medusajs/dtc-starter) — Official Medusa Next.js DTC monorepo starter *(do NOT use the deprecated/archived `medusajs/nextjs-starter-medusa`)*
  - [saleor/storefront](https://github.com/saleor/storefront) — Official Saleor Next.js App Router GraphQL storefront
  - [shadcn/ui](https://github.com/shadcn-ui/ui) — Accessible, Tailwind v4-native UI primitives
- **Official Framework Documentation:**
  - [Next.js Documentation](https://nextjs.org/docs) (target **Next.js 16** App Router, React 19, async request APIs, Turbopack, `proxy.ts`)
  - [Tailwind CSS v4 Documentation](https://tailwindcss.com/docs)
  - [Motion for React Documentation](https://motion.dev/docs/react) (`motion/react`)
  - [GSAP v3 Documentation](https://gsap.com/docs/v3/) (GSAP 3.13+ is 100% free via Webflow, including `ScrollTrigger` and `SplitText`)

Verify package compatibility and licenses before adopting code. Never blindly copy outdated starters or Pages Router patterns.

---

## 4. BRAND IDENTITY & ANTI-SLOP DESIGN RULES

Create a distinct, believable international fashion label (custom SVG wordmark + monogram mark, editorial voice, seasonal collection naming such as *AW26 — "Architectural Ease"*, and cohesive garment SKUs).

**Strict Anti-AI-Slop Guardrails (Mandatory):**
- **NO** generic SaaS purple/blue gradients, neon accents, glowing borders, or glassmorphism cards.
- **NO** emoji icons in UI, "Lorem ipsum" placeholder text, or repetitive 3-column feature-card grids.
- **NO** unverified or hallucinated external image URLs. Every image must be a verified, high-resolution, aspect-ratio-consistent fashion asset (3:4 or 4:5 portrait for garments; 16:9 or 21:9 for editorial campaigns) that loads with `naturalWidth > 0`. Prefer real on-model apparel photography paired with clean studio detail/flat-lay shots.
- **Restrained Luxury Palette:** Anchor the UI in archival neutrals (warm bone/alabaster, chalk white, deep obsidian/charcoal, stone grays) with at most **one** disciplined accent color drawn from the brand or reference image.
- **Typographic Authority:** Pair an expressive editorial display font (for campaign headlines and lookbook titles) with a crisp neo-grotesk or humanist sans-serif for UI, pricing, and metadata, using tabular numerals (`tabular-nums`) for all prices, sizes, and totals.

---

## 5. HOMEPAGE ARCHITECTURE (EDITORIAL RHYTHM, ZERO BLOAT)

Avoid stuffing 14 repetitive sections onto one page. Choreograph **10 intentional, visually distinct editorial chapters** with alternating density, scale, and negative space:

1. **Dismissible Announcement Bar:** Subtle single-line strip (free shipping threshold, seasonal drop notice, or promo code hint).
2. **Adaptive Sticky Header:** Transparent-to-solid scroll transition, animated SVG brand wordmark, structured mega-menu (desktop) / full-height editorial drawer (mobile), predictive Search overlay (`Cmd/Ctrl + K`), Wishlist badge, and Shopping Bag trigger with live item count.
3. **Full-Bleed Editorial Hero:** High-impact campaign photography (or subtle looping video/motion), crisp typography, season tag, and primary + secondary CTAs (`Shop Collection`, `Explore Lookbook`). Must render immediately for fast LCP.
4. **New Arrivals Rail / Asymmetric Grid:** 4–6 signature pieces with interactive color-swatch preview and Quick Add.
5. **Curated Category Showcase:** Asymmetric 2- or 3-panel editorial visual grid (e.g., *Outerwear*, *Tailoring*, *Knitwear*, *Accessories*) with subtle image scale on hover.
6. **Editorial Campaign Feature (Split / Pinned):** Full-width story block highlighting the seasonal collection with pinned copy and parallax/scrubbed lookbook imagery.
7. **Best Sellers Grid:** Curated 4-column desktop / 2-column mobile product showcase with filterable quick-tabs (*All*, *Women*, *Men*, *Essentials*).
8. **Interactive Shoppable Lookbook:** Masonry or horizontal editorial gallery where users can inspect and "Shop This Look" via a slide-over drawer.
9. **Atelier / Brand Story + Verified Fit & Craft Proof:** Concise narrative on fabric provenance, construction, and real customer fit reviews (no cheesy 5-star avatar carousel clichés).
10. **Minimal Newsletter + Architectural Multi-Column Footer:** Validated email signup with instant feedback, brand wordmark, structured navigation, currency/region selector, shipping/returns links, and legal links.

---

## 6. CINEMATIC FIRST-VISIT INTRO (LCP & SEO SAFE)

Build a signature luxury brand entrance **without hurting Core Web Vitals, SEO, or repeat visitors**:
- **Architecture:** Render the real SSR homepage immediately in the DOM. Mount the cinematic intro as a lightweight client overlay on top, gated by `sessionStorage` so it plays **only on first visit per session**.
- **Choreography (`<= 1.8s` total):** Full-viewport archival backdrop, large animated brand wordmark reveal (`SplitText` or SVG stroke/clip-path mask), crisp hairline progress indicator (`00 — 100`), and a smooth curtain/clip-path exit directly into the hero.
- **Mandatory Controls & Accessibility:**
  - Always provide a visible, keyboard-focusable **Skip Intro** button (`Esc` also dismisses).
  - Completely bypass the intro when `prefers-reduced-motion: reduce` is active or on repeat navigation within the session.
  - Keep this branded intro **strictly separate** from technical Next.js `loading.tsx` route skeletons and Suspense fallbacks for collections, PDPs, and search.

---

## 7. COLLECTION PAGE (PLP) & HIGH-CONVERSION PRODUCT CARDS

Follow [Baymard apparel UX research](https://baymard.com/research-articles/apparel-5-best-practices) to make browsing effortless:
- **Product Cards (3:4 or 4:5 portrait ratio):**
  - On-model primary photo with smooth hover transition to secondary angle / fabric detail shot.
  - Interactive **color swatches** that swap the card's preview photo in place.
  - Product title, formatted price (`tabular-nums`), subtle status tag (*New*, *Bestseller*, *Low Stock* — max 1 badge per card).
  - Wishlist heart toggle and hover-revealed **Quick Add size bar** (clicking a size adds directly to the bag and opens/updates the cart with clear confirmation; never add a garment without a selected size).
- **URL-Synced Faceted Filtering & Sorting:**
  - Filter by **Category**, **Size**, **Color**, **Price Range**, and **In-Stock Availability**.
  - Sort by **Featured**, **Newest**, **Price: Low to High**, and **Price: High to Low**.
  - Sync all active filters and sort order to **URL `searchParams`** so links are shareable, refresh-safe, and Back-button-safe. Display active filter chips with one-click clear/reset and a slide-over filter drawer on mobile.

---

## 8. PRODUCT DETAIL PAGE (PDP) — BUILT FOR APPAREL CONFIDENCE

90% of apparel sites lose buyers over fit uncertainty. Implement every core apparel conversion element:
- **Editorial Gallery:** Large vertical stacked gallery on desktop (or crisp thumbnail rail) and swipeable touch carousel with pagination dots on mobile, plus click-to-zoom lightbox with keyboard arrow navigation.
- **Model & Fit Metadata:** Explicitly display model height and size worn (e.g., *"Model is 186 cm / 6'1\" and wears size M"*) directly in the product summary.
- **Exposed Size Selector Buttons:** Never hide sizes in a `<select>` dropdown. Render clear, tactile size buttons with sold-out strikethrough states and dynamic availability per selected color.
- **Comprehensive Size Guide Modal:** Triggered right next to the size selector; includes **cm / in unit toggle**, **US / UK / EU international conversions**, product-specific garment measurements, and how-to-measure tips.
- **Purchase Module:** Color swatches, required size validation (inline prompt if user clicks Add to Bag without choosing a size), quantity stepper, primary **Add to Bag** CTA, Wishlist toggle, and a **Sticky Mobile Add-to-Bag bar** once the main CTA scrolls out of view.
- **Information Accordions:** Product description & styling notes, **Materials & Care** (fabric weight/composition/origin), and **Shipping & Returns** summary visible near the CTA.
- **Customer Reviews with Aggregate Fit Subscore:** Display an aggregate **"Fit" scale bar** (*Runs Small — True to Size — Runs Large*) alongside customer reviews and clickable review photos.
- **Cross-Sell:** "Style With" / Related Products rail.

---

## 9. FUNCTIONAL E-COMMERCE ENGINE & HEADLESS-READY ARCHITECTURE

Build a clean **Commerce Adapter Layer** (`src/lib/commerce/`) with strongly typed interfaces (`Product`, `Variant`, `Collection`, `Cart`, `PromoCode`) backed by a rich, realistic local catalog (minimum 12–16 well-crafted garments across 4+ categories, multiple colorways, sizes, stock counts, and model specs), architected so swapping in Medusa v2 or Saleor requires replacing only the data provider.

Implement full working client + server flows:
- **Slide-Over Shopping Bag Drawer:** Free-shipping progress bar, line-item quantity controls, remove item, color/size summary, promo code input with working demo codes (e.g., `WELCOME10`, `ARCHIVE20`) and validation messages, subtotal/discount/estimated shipping calculation.
- **State Persistence:** Persist Cart, Wishlist, and Recently Viewed items via **Zustand + `localStorage`** using hydration-safe React 19 patterns (zero hydration mismatch warnings).
- **Predictive Search Overlay:** Instant debounced search across titles, categories, materials, and colors, showing live product thumbnails, prices, and trending searches.
- **Demo Checkout Flow (`/checkout`):** Clean, distraction-free multi-step or single-page guest checkout (Contact, Shipping Address, Delivery Method, Payment Preview, Order Summary). Include full client-side validation (`zod` + `react-hook-form` or native typed validation) and a realistic Order Confirmation screen (`/order/[id]`).
- **Explicit Demo Disclosure:** Clearly badge the payment step as a **Working Demo Checkout** (no real card charging or fake payment claims).

---

## 10. MOTION CHOREOGRAPHY (CLEAR DIVISION OF LABOR)

Use **Motion for React (`motion/react`)** and **GSAP 3.13+ (`@gsap/react`)** with strict separation so they never conflict on the same DOM element:
- **Motion for React (`motion/react`):** Cart/navigation/filter drawers (`AnimatePresence`), modal transitions, hover micro-interactions, layout indicator animations (active filter tabs), and lightweight viewport reveals.
- **GSAP + `ScrollTrigger` + `SplitText` (via `useGSAP`):** Cinematic intro timeline, pinned editorial campaign section, subtle scroll-scrubbed lookbook parallax, and headline reveals. Always register plugins safely on the client and clean up contexts automatically via `useGSAP`.
- **Performance & Accessibility:** Animate GPU-composited properties (`transform`, `opacity`, `clip-path`) only. Respect `prefers-reduced-motion: reduce` globally across both Motion (`<MotionConfig reducedMotion="user">`) and GSAP (`gsap.matchMedia()`).

---

## 11. TECHNICAL STACK, SEO & QUALITY STANDARDS

- **Core Stack:** Next.js 16 (App Router) · React 19 · TypeScript (`strict: true`) · Tailwind CSS v4 · shadcn/ui · `motion/react` · `gsap` + `@gsap/react` · `lucide-react` · `zustand` · `zod`.
- **Server-First Architecture:** Default to React Server Components for pages, catalog loading, and metadata; isolate `"use client"` strictly to interactive islands.
- **SEO & Structured Data:** Implement dynamic `generateMetadata` on every route, OpenGraph tags, `sitemap.ts`, `robots.ts`, and `Product` + `BreadcrumbList` JSON-LD on PDPs.
- **Performance Budgets:** `next/image` with explicit `sizes` and container aspect ratios (`CLS < 0.05`), `priority` on the above-the-fold hero image, lazy-loading below the fold, and zero unused dependencies.
- **Accessibility (WCAG 2.2 AA):** Semantic landmarks (`header`, `nav`, `main`, `footer`), skip-to-content link, focus trapping in drawers/modals, keyboard-operable swatches/sizes/carousels, `aria-live="polite"` cart feedback, and `>= 4.5:1` contrast.
- **Responsive Excellence:** Pixel-checked at `1440px` (desktop), `1024px` (laptop), `768px` (tablet), and `390px` (mobile) with zero horizontal overflow (`scrollWidth <= clientWidth`).

---

## 12. EXECUTION WORKFLOW & MANDATORY VERIFICATION GATE

Execute sequentially and do not stop until Phase 7 passes completely:

1. **Phase 1 — Visual & Research Audit:** Analyze the reference image (if provided), define the brand identity, and map the design system.
2. **Phase 2 — Architecture & Tokens:** Inspect the workspace, configure Next.js 16 + Tailwind v4 `@theme` tokens + fonts + `src/lib/commerce/` adapter + typed catalog data.
3. **Phase 3 — Core Shell & Cinematic Intro:** Build the adaptive header, mega-menu, search overlay, footer, and session-gated cinematic intro + `loading.tsx` skeletons.
4. **Phase 4 — Editorial Homepage:** Build all 10 homepage chapters with verified imagery and responsive spacing.
5. **Phase 5 — Shopping Experience:** Build Collection PLP (URL-synced filters/sort), Product Detail Page (gallery zoom, exposed sizes, size guide modal, fit subscore, sticky mobile CTA), Wishlist, Cart Drawer, and Demo Checkout + Order Confirmation.
6. **Phase 6 — Motion & Accessibility Polish:** Wire Motion + GSAP sequences, reduced-motion fallbacks, keyboard navigation, and SEO/JSON-LD metadata.
7. **Phase 7 — Live Build & Browser Verification (Mandatory Gate):**
   - Run TypeScript typecheck, linter, and production build (`npm run build`) with **zero errors**.
   - Launch the dev/prod server and inspect the live rendered pages in a real browser across Desktop (`1440px`) and Mobile (`390px`).
   - Verify: **0 console/hydration errors**, **0 broken images** (`naturalWidth > 0`), **0 horizontal overflow**, working filter URL sync, size-required validation, cart persistence across reload, promo code calculation, and complete demo checkout flow.
   - Fix every visual, spacing, contrast, or interaction flaw found before finishing.
