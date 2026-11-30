import type { Collection, Product, WearType } from '../commerce/types';
import { isProductSoldOut } from '../commerce/engine';

export const DEFAULT_PRODUCTION_ORIGIN = 'https://brand-studio-waqas.vercel.app';
export const DEFAULT_OG_IMAGE_PATH =
  '/assets/aistudio/Gemini_Generated_Image_hr7twqhr7twqhr7t__2__e5cf789c.jpeg';
export const BRAND_NAME = 'Brand Studio';
export const BRAND_CREATOR = 'Waqas';
export const BRAND_PHONE = '+971 50 691 2556';
export const BRAND_FACEBOOK =
  'https://www.facebook.com/share/18YVeksBhx/?mibextid=wwXIfr';

const COLLECTION_NAME_BY_WEAR: Record<WearType, { label: string; slug: string }> = {
  stitched: { label: 'Stitched Shalwar Kameez', slug: 'stitched' },
  unstitched: { label: 'Unstitched Shalwar Kameez', slug: 'unstitched' },
  'festive-formal': { label: 'Festive Shalwar Kameez', slug: 'festive' },
  'daily-campus': { label: 'Daily & Campus Shalwar Kameez', slug: 'daily' },
};

export type SeoPageKind =
  | 'home'
  | 'collection'
  | 'product'
  | 'track-order'
  | 'policy'
  | 'wishlist'
  | 'checkout'
  | 'order'
  | 'admin'
  | 'not-found';

export interface GenerateMetadataInput {
  page: SeoPageKind;
  pathname: string;
  origin?: string;
  product?: Product;
  collection?: Collection;
  orderId?: string;
  policyTitle?: string;
  policyDescription?: string;
}

export interface PageMetadata {
  title: string;
  description: string;
  canonicalUrl: string;
  robots: 'index, follow' | 'noindex, nofollow';
  openGraph: {
    type: 'website' | 'product';
    siteName: string;
    title: string;
    description: string;
    url: string;
    image: string;
    imageAlt: string;
    locale: string;
    priceAmount?: string;
    priceCurrency?: string;
    availability?: 'in stock' | 'out of stock';
  };
  twitter: {
    card: 'summary_large_image';
    title: string;
    description: string;
    image: string;
    imageAlt: string;
  };
  jsonLd: Record<string, unknown>[];
}

export function resolveSiteOrigin(explicitOrigin?: string): string {
  if (explicitOrigin && /^https?:\/\//i.test(explicitOrigin)) {
    return explicitOrigin.replace(/\/+$/, '');
  }
  const envOrigin =
    typeof import.meta !== 'undefined' && import.meta.env?.VITE_SITE_URL
      ? String(import.meta.env.VITE_SITE_URL).trim()
      : '';
  if (envOrigin && /^https?:\/\//i.test(envOrigin)) {
    return envOrigin.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, '');
  }
  return DEFAULT_PRODUCTION_ORIGIN;
}

export function toAbsoluteUrl(pathOrUrl: string, origin: string): string {
  if (!pathOrUrl) return `${origin}${DEFAULT_OG_IMAGE_PATH}`;
  if (/^https?:\/\//i.test(pathOrUrl) || pathOrUrl.startsWith('data:')) {
    return pathOrUrl;
  }
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${origin}${normalized}`;
}

function clampDescription(text: string, maxLen = 158): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

function buildOrganizationSchema(origin: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: BRAND_NAME,
    url: origin,
    logo: toAbsoluteUrl(DEFAULT_OG_IMAGE_PATH, origin),
    founder: {
      '@type': 'Person',
      name: BRAND_CREATOR,
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: BRAND_PHONE,
      contactType: 'customer service',
      availableLanguage: ['English', 'Urdu'],
    },
    sameAs: [BRAND_FACEBOOK],
  };
}

function buildWebsiteSchema(origin: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: BRAND_NAME,
    url: origin,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${origin}/collections?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

function buildBreadcrumbSchema(
  origin: string,
  crumbs: { name: string; path: string }[]
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: toAbsoluteUrl(crumb.path, origin),
    })),
  };
}

function buildProductSchema(
  product: Product,
  canonicalUrl: string,
  origin: string
): Record<string, unknown> {
  const soldOut = isProductSoldOut(product);
  const collectionMeta = COLLECTION_NAME_BY_WEAR[product.wearType];
  const images = product.colorways
    .flatMap((cw) => cw.images.map((img) => toAbsoluteUrl(img.src, origin)))
    .filter(Boolean);

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.editorialDescription || product.subtitle,
    sku: product.sku,
    category: `Women's Shalwar Kameez > ${collectionMeta.label}`,
    material: product.composition,
    color: product.colorways.map((c) => c.name).join(', '),
    image: images.length > 0 ? images : [toAbsoluteUrl(DEFAULT_OG_IMAGE_PATH, origin)],
    brand: {
      '@type': 'Brand',
      name: BRAND_NAME,
    },
    offers: {
      '@type': 'Offer',
      url: canonicalUrl,
      priceCurrency: 'PKR',
      price: String(product.pricePkr),
      availability: soldOut
        ? 'https://schema.org/OutOfStock'
        : 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name: BRAND_NAME,
      },
    },
  };

  if (product.reviews && product.reviews.length > 0) {
    const avg =
      product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length;
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: avg.toFixed(1),
      reviewCount: String(product.reviews.length),
    };
    schema.review = product.reviews.map((rev) => ({
      '@type': 'Review',
      author: { '@type': 'Person', name: rev.author },
      reviewRating: {
        '@type': 'Rating',
        ratingValue: String(rev.rating),
        bestRating: '5',
      },
      reviewBody: rev.comment,
    }));
  }

  return schema;
}

/**
 * Generates unique, SEO-compliant page metadata, OpenGraph/Twitter social cards,
 * canonical URLs, robots directives, and Schema.org JSON-LD for every route.
 */
export function generateMetadata(input: GenerateMetadataInput): PageMetadata {
  const origin = resolveSiteOrigin(input.origin);
  const cleanPath = input.pathname.startsWith('/')
    ? input.pathname
    : `/${input.pathname}`;
  const canonicalUrl = toAbsoluteUrl(cleanPath, origin);
  const defaultImage = toAbsoluteUrl(DEFAULT_OG_IMAGE_PATH, origin);

  if (input.page === 'product' && input.product) {
    const product = input.product;
    const collectionMeta = COLLECTION_NAME_BY_WEAR[product.wearType];
    const primaryImg = product.colorways[0]?.images[0];
    const ogImage = toAbsoluteUrl(primaryImg?.src ?? DEFAULT_OG_IMAGE_PATH, origin);
    const ogImageAlt =
      primaryImg?.alt || `${product.title} — ${collectionMeta.label} by ${BRAND_NAME}`;
    const soldOut = isProductSoldOut(product);

    const title = `${product.title} | ${collectionMeta.label} — ${BRAND_NAME}`;
    const description = clampDescription(
      `Shop ${product.title} from our ${collectionMeta.label} collection (${product.pieceFabricSubtitle}). ${product.subtitle}. Pakistan COD & DHL Worldwide Express at ${BRAND_NAME}.`
    );

    return {
      title,
      description,
      canonicalUrl,
      robots: 'index, follow',
      openGraph: {
        type: 'product',
        siteName: BRAND_NAME,
        title,
        description,
        url: canonicalUrl,
        image: ogImage,
        imageAlt: ogImageAlt,
        locale: 'en_US',
        priceAmount: String(product.pricePkr),
        priceCurrency: 'PKR',
        availability: soldOut ? 'out of stock' : 'in stock',
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        image: ogImage,
        imageAlt: ogImageAlt,
      },
      jsonLd: [
        buildOrganizationSchema(origin),
        buildBreadcrumbSchema(origin, [
          { name: 'Home', path: '/' },
          { name: collectionMeta.label, path: `/collections/${collectionMeta.slug}` },
          { name: product.title, path: cleanPath },
        ]),
        buildProductSchema(product, canonicalUrl, origin),
      ],
    };
  }

  if (input.page === 'collection' && input.collection) {
    const col = input.collection;
    const title = `${col.title} | ${BRAND_NAME}`;
    const description = clampDescription(
      `${col.editorialIntro} Browse 3-Piece and 2-Piece Pakistani Women's Shalwar Kameez with Pakistan COD & DHL Worldwide Express.`
    );

    return {
      title,
      description,
      canonicalUrl,
      robots: 'index, follow',
      openGraph: {
        type: 'website',
        siteName: BRAND_NAME,
        title,
        description,
        url: canonicalUrl,
        image: defaultImage,
        imageAlt: `${col.title} — ${BRAND_NAME}`,
        locale: 'en_US',
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        image: defaultImage,
        imageAlt: `${col.title} — ${BRAND_NAME}`,
      },
      jsonLd: [
        buildOrganizationSchema(origin),
        buildBreadcrumbSchema(origin, [
          { name: 'Home', path: '/' },
          { name: col.title, path: cleanPath },
        ]),
      ],
    };
  }

  if (input.page === 'track-order') {
    const title = `Track Your Order | ${BRAND_NAME}`;
    const description =
      'Check live dispatch status for your Brand Studio Pakistani Women’s Shalwar Kameez order via Order ID or WhatsApp phone number.';
    return {
      title,
      description,
      canonicalUrl,
      robots: 'index, follow',
      openGraph: {
        type: 'website',
        siteName: BRAND_NAME,
        title,
        description,
        url: canonicalUrl,
        image: defaultImage,
        imageAlt: `${BRAND_NAME} Order Tracking`,
        locale: 'en_US',
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        image: defaultImage,
        imageAlt: `${BRAND_NAME} Order Tracking`,
      },
      jsonLd: [
        buildOrganizationSchema(origin),
        buildBreadcrumbSchema(origin, [
          { name: 'Home', path: '/' },
          { name: 'Track Order', path: '/track-order' },
        ]),
      ],
    };
  }

  if (input.page === 'policy') {
    const policyName = input.policyTitle || 'Store Policy';
    const title = `${policyName} | ${BRAND_NAME}`;
    const description = clampDescription(
      input.policyDescription ||
        `${policyName} for Brand Studio — Pakistani Women's Shalwar Kameez shipped across Pakistan, UAE, UK, US & Canada.`
    );
    return {
      title,
      description,
      canonicalUrl,
      robots: 'index, follow',
      openGraph: {
        type: 'website',
        siteName: BRAND_NAME,
        title,
        description,
        url: canonicalUrl,
        image: defaultImage,
        imageAlt: `${policyName} — ${BRAND_NAME}`,
        locale: 'en_US',
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        image: defaultImage,
        imageAlt: `${policyName} — ${BRAND_NAME}`,
      },
      jsonLd: [
        buildOrganizationSchema(origin),
        buildBreadcrumbSchema(origin, [
          { name: 'Home', path: '/' },
          { name: policyName, path: cleanPath },
        ]),
      ],
    };
  }

  // Private / transactional / error routes — explicitly noindex, nofollow
  if (
    input.page === 'admin' ||
    input.page === 'checkout' ||
    input.page === 'order' ||
    input.page === 'wishlist' ||
    input.page === 'not-found'
  ) {
    const titleMap: Record<
      'admin' | 'checkout' | 'order' | 'wishlist' | 'not-found',
      string
    > = {
      admin: `Admin Studio | ${BRAND_NAME}`,
      checkout: `Secure Checkout | ${BRAND_NAME}`,
      order: input.orderId
        ? `Order ${input.orderId} Confirmed | ${BRAND_NAME}`
        : `Order Confirmation | ${BRAND_NAME}`,
      wishlist: `Saved Wishlist | ${BRAND_NAME}`,
      'not-found': `Page Not Found | ${BRAND_NAME}`,
    };
    const title = titleMap[input.page];
    const description = `${BRAND_NAME} — Pakistani Women's Shalwar Kameez.`;
    return {
      title,
      description,
      canonicalUrl,
      robots: 'noindex, nofollow',
      openGraph: {
        type: 'website',
        siteName: BRAND_NAME,
        title,
        description,
        url: canonicalUrl,
        image: defaultImage,
        imageAlt: BRAND_NAME,
        locale: 'en_US',
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        image: defaultImage,
        imageAlt: BRAND_NAME,
      },
      jsonLd: [],
    };
  }

  // Default: Home page
  const title = `${BRAND_NAME} — Modern Pakistani Women's Shalwar Kameez`;
  const description = clampDescription(
    "Shop modern Pakistani Women's Shalwar Kameez at Brand Studio — Stitched Ready-to-Wear, Unstitched 3-Piece suits with Custom Lahore Tailoring, and Festive Formals shipped worldwide."
  );

  return {
    title,
    description,
    canonicalUrl,
    robots: 'index, follow',
    openGraph: {
      type: 'website',
      siteName: BRAND_NAME,
      title,
      description,
      url: canonicalUrl,
      image: defaultImage,
      imageAlt: `${BRAND_NAME} Pakistani Women's Shalwar Kameez Collection`,
      locale: 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      image: defaultImage,
      imageAlt: `${BRAND_NAME} Pakistani Women's Shalwar Kameez Collection`,
    },
    jsonLd: [buildOrganizationSchema(origin), buildWebsiteSchema(origin)],
  };
}

function upsertMeta(
  attrName: 'name' | 'property',
  attrValue: string,
  content?: string
) {
  if (typeof document === 'undefined') return;
  const selector = `meta[${attrName}="${attrValue}"]`;
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!content) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertJsonLd(schemas: Record<string, unknown>[]) {
  if (typeof document === 'undefined') return;
  const id = 'brand-studio-dynamic-jsonld';
  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (schemas.length === 0) {
    if (script) script.remove();
    return;
  }
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(
    schemas.length === 1 ? schemas[0] : schemas
  );
}

/**
 * Applies generated metadata directly into document <head> (title, meta, OpenGraph,
 * Twitter Card, canonical link, optional Search Console / Bing verification, and JSON-LD).
 */
export function applyPageMetadata(meta: PageMetadata): void {
  if (typeof document === 'undefined') return;

  document.title = meta.title;

  upsertMeta('name', 'description', meta.description);
  upsertMeta('name', 'robots', meta.robots);

  upsertMeta('property', 'og:type', meta.openGraph.type);
  upsertMeta('property', 'og:site_name', meta.openGraph.siteName);
  upsertMeta('property', 'og:title', meta.openGraph.title);
  upsertMeta('property', 'og:description', meta.openGraph.description);
  upsertMeta('property', 'og:url', meta.openGraph.url);
  upsertMeta('property', 'og:image', meta.openGraph.image);
  upsertMeta('property', 'og:image:alt', meta.openGraph.imageAlt);
  upsertMeta('property', 'og:locale', meta.openGraph.locale);

  // Product-specific OpenGraph tags (auto-removed on non-product routes)
  upsertMeta('property', 'product:price:amount', meta.openGraph.priceAmount);
  upsertMeta('property', 'product:price:currency', meta.openGraph.priceCurrency);
  upsertMeta('property', 'product:availability', meta.openGraph.availability);

  upsertMeta('name', 'twitter:card', meta.twitter.card);
  upsertMeta('name', 'twitter:title', meta.twitter.title);
  upsertMeta('name', 'twitter:description', meta.twitter.description);
  upsertMeta('name', 'twitter:image', meta.twitter.image);
  upsertMeta('name', 'twitter:image:alt', meta.twitter.imageAlt);

  // Optional Google Search Console & Bing Webmaster Tools verification tokens
  const googleToken =
    typeof import.meta !== 'undefined'
      ? import.meta.env?.VITE_GOOGLE_SITE_VERIFICATION
      : undefined;
  const bingToken =
    typeof import.meta !== 'undefined'
      ? import.meta.env?.VITE_BING_SITE_VERIFICATION
      : undefined;
  if (googleToken) {
    upsertMeta('name', 'google-site-verification', String(googleToken).trim());
  }
  if (bingToken) {
    upsertMeta('name', 'msvalidate.01', String(bingToken).trim());
  }

  upsertCanonical(meta.canonicalUrl);
  upsertJsonLd(meta.jsonLd);
}
