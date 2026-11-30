import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Collection, Product } from '../commerce/types';
import { generateMetadata } from './metadata';

const TEST_ORIGIN = 'https://brand-studio-waqas.vercel.app';

const SAMPLE_PRODUCT: Product = {
  id: 'bs-sk-001',
  slug: 'zoya-sage-lawn-shalwar-kameez',
  sku: 'BS-SK-01',
  title: 'Zoya Sage Green Embroidered Lawn 3-Piece Shalwar Kameez',
  subtitle: 'Botanical resham embroidered kameez with organza dupatta and shalwar',
  pieceFabricSubtitle: '3-Piece • Embroidered Lawn',
  category: 'stitched',
  department: 'stitched',
  wearType: 'stitched',
  pieceType: '3-piece',
  fabric: 'Lawn',
  seasonTag: 'Summer Breathable',
  occasion: 'Festive / Eid',
  pricePkr: 13500,
  statusTag: 'NEW',
  isFeatured: true,
  isNewArrival: true,
  createdAt: '2026-10-24',
  colorways: [
    {
      name: 'Sage Mist',
      hex: '#A7B8A8',
      images: [
        {
          src: '/assets/zoya-sage-lawn.jpg',
          alt: 'Zoya Sage Green Embroidered Lawn 3-Piece Shalwar Kameez',
        },
      ],
    },
  ],
  sizes: ['XS', 'S', 'M', 'L', 'XL'],
  inventory: { XS: 0, S: 8, M: 10, L: 6, XL: 3, UNSTITCHED: 0 },
  material: 'Combed Egyptian Lawn',
  composition: '100% Cotton Lawn',
  origin: 'Lahore, Pakistan',
  careInstructions: ['Dry clean recommended'],
  fitNote: 'Classic straight cut',
  modelInfo: 'Model wears S',
  editorialDescription: 'Airy sage lawn 3-Piece Shalwar Kameez.',
  highlights: ['3-Piece Ready-to-Wear'],
  measurements: [
    { size: 'S', chestCm: 94, waistCm: 82, hipCm: 102, shirtLengthCm: 112, shalwarLengthCm: 99 },
  ],
};

const SAMPLE_COLLECTION: Collection = {
  slug: 'unstitched',
  title: 'Unstitched Shalwar Kameez',
  subtitle: 'Generous 3-Piece unstitched yardage with optional Lahore Atelier tailoring',
  editorialIntro:
    'Explore Brand Studio Unstitched Pakistani Women’s Shalwar Kameez in Lawn, Organza, and Winter Khaddar.',
  wearTypeFilter: 'unstitched',
};

describe('Brand Studio SEO — generateMetadata & Structured Data', () => {
  it('generates product-specific title, description, OpenGraph, canonical, and Schema.org Product JSON-LD', () => {
    const meta = generateMetadata({
      page: 'product',
      pathname: `/product/${SAMPLE_PRODUCT.slug}`,
      origin: TEST_ORIGIN,
      product: SAMPLE_PRODUCT,
    });

    assert.equal(meta.robots, 'index, follow');
    assert.ok(meta.title.includes(SAMPLE_PRODUCT.title));
    assert.ok(meta.title.includes('Stitched Shalwar Kameez'));
    assert.ok(meta.title.includes('Brand Studio'));
    assert.ok(meta.description.length <= 160);
    assert.equal(meta.canonicalUrl, `${TEST_ORIGIN}/product/${SAMPLE_PRODUCT.slug}`);

    // OpenGraph product tags
    assert.equal(meta.openGraph.type, 'product');
    assert.equal(meta.openGraph.title, meta.title);
    assert.equal(meta.openGraph.url, meta.canonicalUrl);
    assert.equal(meta.openGraph.priceAmount, String(SAMPLE_PRODUCT.pricePkr));
    assert.equal(meta.openGraph.priceCurrency, 'PKR');
    assert.equal(meta.openGraph.availability, 'in stock');
    assert.ok(meta.openGraph.image.startsWith('https://'));

    // Structured data includes Organization, BreadcrumbList, and Product
    const types = meta.jsonLd.map((entry) => entry['@type']);
    assert.ok(types.includes('Organization'));
    assert.ok(types.includes('BreadcrumbList'));
    assert.ok(types.includes('Product'));

    const productSchema = meta.jsonLd.find(
      (entry) => entry['@type'] === 'Product'
    ) as Record<string, unknown>;
    assert.equal(productSchema.sku, SAMPLE_PRODUCT.sku);
    const offer = productSchema.offers as Record<string, unknown>;
    assert.equal(offer.price, String(SAMPLE_PRODUCT.pricePkr));
    assert.equal(offer.priceCurrency, 'PKR');
    assert.equal(offer.availability, 'https://schema.org/InStock');
  });

  it('generates unique collection metadata and breadcrumbs with index, follow', () => {
    const meta = generateMetadata({
      page: 'collection',
      pathname: '/collections/unstitched',
      origin: TEST_ORIGIN,
      collection: SAMPLE_COLLECTION,
    });

    assert.equal(meta.robots, 'index, follow');
    assert.ok(meta.title.includes(SAMPLE_COLLECTION.title));
    assert.equal(meta.canonicalUrl, `${TEST_ORIGIN}/collections/unstitched`);
    assert.equal(meta.openGraph.type, 'website');
    assert.ok(meta.jsonLd.some((entry) => entry['@type'] === 'BreadcrumbList'));
  });

  it('marks homepage indexable with Organization and WebSite SearchAction schema', () => {
    const meta = generateMetadata({
      page: 'home',
      pathname: '/',
      origin: TEST_ORIGIN,
    });

    assert.equal(meta.robots, 'index, follow');
    assert.equal(meta.canonicalUrl, `${TEST_ORIGIN}/`);
    assert.ok(meta.jsonLd.some((entry) => entry['@type'] === 'Organization'));
    assert.ok(meta.jsonLd.some((entry) => entry['@type'] === 'WebSite'));
  });

  it('applies noindex, nofollow strictly to private transactional/admin routes', () => {
    for (const privatePage of ['admin', 'checkout', 'order', 'wishlist', 'not-found'] as const) {
      const meta = generateMetadata({
        page: privatePage,
        pathname: `/${privatePage}`,
        origin: TEST_ORIGIN,
      });
      assert.equal(meta.robots, 'noindex, nofollow');
    }
  });
});
