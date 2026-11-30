import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  adminNewProductSchema,
  BRAND_SUPPORT_EMAIL,
  BRAND_WHATSAPP_NUMBER,
  buildEffectiveCatalog,
  buildOrderEmailText,
  buildOrderInvoiceHtml,
  buildProductFromAdminInput,
  buildWhatsAppCheckoutOrderUrl,
  buildWhatsAppOrderUrl,
  calculateCartTotals,
  createOrderId,
  customStitchingMeasurementsSchema,
  filterAndSortProducts,
  formatMoney,
  getStitchingFeePkr,
  lookupOrderTracking,
  parseFiltersFromSearchParams,
  recommendPakistaniSize,
  serializeFiltersToSearchParams,
  VALID_PROMO_CODES,
  validateShippingAddress,
} from './engine';
import type {
  CartItem,
  OrderRecord,
  Product,
  ShippingMethod,
  TrackingLookupResult,
} from './types';

const sampleDomestic: ShippingMethod = {
  id: 'pk-express',
  label: 'Pakistan Nationwide Express',
  eta: '2–4 business days',
  costPkr: 350,
  region: 'domestic',
};

const sampleIntl: ShippingMethod = {
  id: 'intl-dhl',
  label: 'DHL Worldwide Express',
  eta: '5–8 business days',
  costPkr: 5800,
  region: 'international',
};

const FIXTURE_PRODUCTS: Product[] = [
  {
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
        images: [{ src: '/img/zoya.jpg', alt: 'Zoya Shalwar Kameez' }],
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
  },
  {
    id: 'bs-sk-008',
    slug: 'zarmeen-terracotta-khaddar-unstitched-shalwar-kameez',
    sku: 'BS-SK-08',
    title: 'Zarmeen Terracotta Winter Khaddar Unstitched 3-Piece Shalwar Kameez',
    subtitle: 'Winter khaddar 3-piece unstitched suit',
    pieceFabricSubtitle: '3-Piece • Unstitched Khaddar',
    category: 'unstitched',
    department: 'unstitched',
    wearType: 'unstitched',
    pieceType: '3-piece',
    fabric: 'Khaddar',
    seasonTag: 'Winter Heavyweight',
    occasion: 'Winter Edit',
    pricePkr: 11400,
    isFeatured: true,
    isNewArrival: true,
    createdAt: '2026-10-17',
    colorways: [
      {
        name: 'Warm Terracotta',
        hex: '#A95C42',
        images: [{ src: '/img/zarmeen.jpg', alt: 'Zarmeen Shalwar Kameez' }],
      },
    ],
    sizes: ['UNSTITCHED', 'XS', 'S', 'M', 'L', 'XL'],
    inventory: { XS: 6, S: 10, M: 12, L: 8, XL: 5, UNSTITCHED: 24 },
    material: 'Pure Cotton Khaddar',
    composition: '100% Khaddar',
    origin: 'Kamalia & Lahore',
    careInstructions: ['Cold hand wash'],
    fitNote: 'Generous unstitched yardage',
    modelInfo: 'Model wears standard S',
    editorialDescription: 'Warm winter khaddar 3-Piece Shalwar Kameez.',
    highlights: ['Optional Atelier Stitching'],
    measurements: [
      { size: 'S', chestCm: 94, waistCm: 82, hipCm: 102, shirtLengthCm: 112, shalwarLengthCm: 99 },
    ],
    stitchingConfig: {
      standardFeePkr: 2800,
      customFeePkr: 3800,
      unstitchedLeadTime: 'Dispatches within 24 hours',
      stitchedLeadTime: 'Tailored & dispatched in 5–7 business days',
      fabricYardage: ['3.25m Kameez', '2.5m Shalwar', '2.5m Dupatta'],
      yardageSpecs: {
        shirt: '3.25 Meters Embroidered Brushed Khaddar',
        shalwar: '2.5 Meters Dyed Winter Khaddar',
        dupatta: '2.5 Meters Woven Jacquard Wool-Blend Shawl',
      },
    },
  },
  {
    id: 'bs-sk-007',
    slug: 'hina-lavender-organza-unstitched-shalwar-kameez',
    sku: 'BS-SK-07',
    title: 'Hina Lavender Organza Unstitched 3-Piece Shalwar Kameez',
    subtitle: 'Embroidered organza 3-piece unstitched suit',
    pieceFabricSubtitle: '3-Piece • Unstitched Organza',
    category: 'unstitched',
    department: 'unstitched',
    wearType: 'unstitched',
    pieceType: '3-piece',
    fabric: 'Organza',
    seasonTag: 'All-Season',
    occasion: 'Festive / Eid',
    pricePkr: 18500,
    isFeatured: true,
    isNewArrival: true,
    createdAt: '2026-10-18',
    colorways: [
      {
        name: 'Soft Lavender',
        hex: '#C4B7CB',
        images: [{ src: '/img/hina.jpg', alt: 'Hina Shalwar Kameez' }],
      },
    ],
    sizes: ['UNSTITCHED', 'XS', 'S', 'M', 'L', 'XL'],
    inventory: { XS: 5, S: 8, M: 8, L: 6, XL: 4, UNSTITCHED: 18 },
    material: 'Embroidered Silk Organza',
    composition: '100% Silk Organza',
    origin: 'Lahore, Pakistan',
    careInstructions: ['Dry clean only'],
    fitNote: 'Unstitched with optional tailoring',
    modelInfo: 'Model wears S',
    editorialDescription: 'Whisper-light lavender organza 3-Piece Shalwar Kameez.',
    highlights: ['Optional Atelier Stitching'],
    measurements: [
      { size: 'S', chestCm: 94, waistCm: 82, hipCm: 102, shirtLengthCm: 112, shalwarLengthCm: 99 },
    ],
    stitchingConfig: {
      standardFeePkr: 3500,
      customFeePkr: 4800,
      unstitchedLeadTime: 'Dispatches within 24 hours',
      stitchedLeadTime: 'Tailored & dispatched in 5–7 business days',
      fabricYardage: ['3.0m Kameez', '4.5m Shalwar + Slip', '2.5m Dupatta'],
      yardageSpecs: {
        shirt: '3.0 Meters Embroidered Silk Organza',
        shalwar: '2.5 Meters Dyed Pure Raw Silk',
        dupatta: '2.5 Meters Scalloped Organza',
      },
    },
  },
  {
    id: 'bs-sk-010',
    slug: 'saira-powder-blue-lawn-2pc-shalwar-kameez',
    sku: 'BS-SK-10',
    title: 'Saira Powder Blue Embroidered Lawn 2-Piece Shalwar Kameez',
    subtitle: 'Sky-blue embroidered lawn 2-piece suit',
    pieceFabricSubtitle: '2-Piece • Embroidered Lawn',
    category: 'daily',
    department: 'stitched',
    wearType: 'daily-campus',
    pieceType: '2-piece',
    fabric: 'Lawn',
    seasonTag: 'Summer Breathable',
    occasion: 'Daily Casual',
    pricePkr: 6950,
    isFeatured: false,
    isNewArrival: true,
    createdAt: '2026-10-15',
    colorways: [
      {
        name: 'Powder Blue',
        hex: '#AFC7D9',
        images: [{ src: '/img/saira.jpg', alt: 'Saira Shalwar Kameez' }],
      },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    inventory: { XS: 7, S: 11, M: 12, L: 8, XL: 4, UNSTITCHED: 0 },
    material: 'Pure Cotton Lawn',
    composition: '100% Cotton Lawn',
    origin: 'Lahore, Pakistan',
    careInstructions: ['Gentle cold wash'],
    fitNote: 'Relaxed summer fit',
    modelInfo: 'Model wears S',
    editorialDescription: 'Powder blue 2-Piece Shalwar Kameez.',
    highlights: ['2-Piece Ready-to-Wear'],
    measurements: [
      { size: 'S', chestCm: 94, waistCm: 82, hipCm: 102, shirtLengthCm: 112, shalwarLengthCm: 99 },
    ],
  },
  {
    id: 'bs-sk-006',
    slug: 'ayla-pearl-white-chiffon-shalwar-kameez',
    sku: 'BS-SK-06',
    title: 'Ayla Pearl White Embroidered Chiffon 3-Piece Shalwar Kameez',
    subtitle: 'Pure embroidered chiffon wedding formal suit',
    pieceFabricSubtitle: '3-Piece • Embroidered Chiffon',
    category: 'festive',
    department: 'festive',
    wearType: 'festive-formal',
    pieceType: '3-piece',
    fabric: 'Chiffon',
    seasonTag: 'All-Season',
    occasion: 'Wedding / Shaadi',
    pricePkr: 32000,
    statusTag: 'LIMITED',
    isFeatured: true,
    isNewArrival: true,
    createdAt: '2026-10-20',
    colorways: [
      {
        name: 'Pearl White',
        hex: '#F3F2EE',
        images: [{ src: '/img/ayla.jpg', alt: 'Ayla Shalwar Kameez' }],
      },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    inventory: { XS: 0, S: 3, M: 4, L: 2, XL: 1, UNSTITCHED: 0 },
    material: 'Pure Crinkle Chiffon',
    composition: '100% Silk Chiffon',
    origin: 'Lahore, Pakistan',
    careInstructions: ['Dry clean only'],
    fitNote: 'Tailored formal cut',
    modelInfo: 'Model wears S',
    editorialDescription: 'Pearl white Nikkah 3-Piece Shalwar Kameez.',
    highlights: ['3-Piece Wedding Formal'],
    measurements: [
      { size: 'S', chestCm: 94, waistCm: 82, hipCm: 102, shirtLengthCm: 112, shalwarLengthCm: 99 },
    ],
  },
];

function makeCartItem(
  product: Product,
  qty = 1,
  overrides: Partial<CartItem> = {}
): CartItem {
  return {
    key: `${product.id}::${product.colorways[0].name}::S`,
    productId: product.id,
    slug: product.slug,
    title: product.title,
    category: product.category,
    wearType: product.wearType,
    pieceFabricSubtitle: product.pieceFabricSubtitle,
    colorName: product.colorways[0].name,
    colorHex: product.colorways[0].hex,
    size: 'S',
    pricePkr: product.pricePkr,
    basePricePkr: product.pricePkr,
    quantity: qty,
    image: product.colorways[0].images[0],
    ...overrides,
  };
}

describe('Brand Studio — Strict Women’s Shalwar Kameez Catalog & Rebrand Audit', () => {
  const catalogPath = path.resolve(process.cwd(), 'src/lib/commerce/catalog.ts');
  const catalogSource = fs.readFileSync(catalogPath, 'utf8');

  it('defines at least 12 products with 100% unique primary ASSETS references', () => {
    const productsBlock = catalogSource.slice(
      catalogSource.indexOf('export const PRODUCTS:'),
      catalogSource.indexOf('export const COLLECTIONS:')
    );
    const idMatches = [...productsBlock.matchAll(/id:\s*'bs-sk-\d+'/g)];
    assert.ok(
      idMatches.length >= 12,
      `Expected >= 12 Women's Shalwar Kameez products, found ${idMatches.length}`
    );

    const srcMatches = [...productsBlock.matchAll(/src:\s*(ASSETS\.[a-zA-Z0-9_]+)/g)].map(
      (m) => m[1]
    );
    assert.equal(srcMatches.length, idMatches.length);
    assert.equal(new Set(srcMatches).size, srcMatches.length);
  });

  it('contains zero legacy brand names or banned terms in catalog.ts', () => {
    const bannedPatterns = [
      /rayan/i,
      /noor\s*&\s*zari/i,
      /\bkhadi\b/i,
      /\btrouser(s)?\b/i,
      /\bbottoms\b/i,
      /\bcarryall\b/i,
      /\bleather\b/i,
      /\bgharara\b/i,
      /\bpishwas\b/i,
      /\bkaftan\b/i,
    ];

    for (const pattern of bannedPatterns) {
      assert.equal(
        pattern.test(catalogSource),
        false,
        `Found forbidden term matching ${pattern} in catalog.ts`
      );
    }
  });
});

describe('Brand Studio — Commerce Engine, Promos, WhatsApp & Tracking', () => {
  it('supports Brand Studio promo codes BRAND10, EID10, VIP10, PREPAID5 and BS order IDs', () => {
    assert.ok(VALID_PROMO_CODES.BRAND10);
    assert.ok(VALID_PROMO_CODES.EID10);
    assert.ok(VALID_PROMO_CODES.VIP10);
    assert.ok(VALID_PROMO_CODES.PREPAID5);
    assert.ok(createOrderId().startsWith('BS-'));
    assert.equal(BRAND_WHATSAPP_NUMBER, '971506912556');
  });

  it('formats PKR and international diaspora currencies accurately', () => {
    assert.equal(formatMoney(13500, 'PKR'), 'Rs. 13,500');
    assert.ok(formatMoney(27800, 'USD').startsWith('$'));
    assert.ok(formatMoney(35600, 'GBP').startsWith('£'));
    assert.ok(formatMoney(15140, 'AED').startsWith('AED '));
    assert.ok(formatMoney(20200, 'CAD').startsWith('CA$'));
  });

  it('evaluates 3-tier cart rewards and applies 10% unstitched bundle + BRAND10 + 5% prepaid discount', () => {
    const unstitched = FIXTURE_PRODUCTS.filter((p) => p.wearType === 'unstitched');
    const totals = calculateCartTotals(
      [makeCartItem(unstitched[0], 1), makeCartItem(unstitched[1], 1)],
      {
        promoCode: 'BRAND10',
        shippingMethod: sampleDomestic,
        paymentMethod: 'card',
      }
    );

    const rawSub = unstitched[0].pricePkr + unstitched[1].pricePkr;
    assert.equal(totals.unstitchedCount, 2);
    assert.equal(totals.unstitchedBundleDiscountPkr, Math.round(rawSub * 0.1));
    assert.ok(totals.promoDiscountPkr > 0);
    assert.ok(totals.prepaidDiscountPkr > 0);
    assert.equal(totals.shippingPkr, 0);
    assert.equal(totals.qualifiesFreeGift, true);

    const intlHigh = calculateCartTotals(
      [makeCartItem(FIXTURE_PRODUCTS[4], 2)],
      { shippingMethod: sampleIntl }
    );
    assert.equal(intlHigh.qualifiesFreeIntlShipping, true);
    assert.equal(intlHigh.shippingPkr, 0);
  });

  it('builds live WhatsApp order links targeting +971 50 691 2556 with product URL', () => {
    const waUrl = buildWhatsAppOrderUrl({
      product: FIXTURE_PRODUCTS[0],
      colorName: 'Sage Mist',
      size: 'M',
      currency: 'AED',
      productUrl: 'https://brandstudio.example/product/zoya-sage-lawn-shalwar-kameez',
    });
    assert.ok(waUrl.startsWith('https://wa.me/971506912556?text='));
    const decoded = decodeURIComponent(waUrl);
    assert.ok(decoded.includes('Brand Studio'));
    assert.ok(decoded.includes('BS-SK-01'));
    assert.ok(decoded.includes('https://brandstudio.example/product/zoya-sage-lawn-shalwar-kameez'));
  });

  it('builds direct WhatsApp checkout URL and email/invoice payloads including Rayantazeem5@gmail.com', () => {
    assert.equal(BRAND_SUPPORT_EMAIL, 'Rayantazeem5@gmail.com');

    const order: OrderRecord = {
      id: 'BS-774411',
      createdAt: '2026-11-29T12:00:00Z',
      currency: 'PKR',
      items: [makeCartItem(FIXTURE_PRODUCTS[0], 1)],
      shippingAddress: {
        email: 'fatima.client@example.com',
        firstName: 'Fatima',
        lastName: 'Zahra',
        address1: 'House 14, Block C, Gulberg',
        city: 'Lahore',
        postalCode: '54660',
        country: 'Pakistan',
        phone: '+92 300 5544332',
      },
      shippingMethod: sampleDomestic,
      paymentMethod: 'cod',
      codConfirmed: false,
      subtotalPkr: 13500,
      bundleDiscountPkr: 0,
      promoDiscountPkr: 0,
      prepaidDiscountPkr: 0,
      discountPkr: 0,
      shippingPkr: 0,
      totalPkr: 13500,
      freeGiftIncluded: true,
    };

    const checkoutWa = buildWhatsAppCheckoutOrderUrl(order);
    assert.ok(checkoutWa.startsWith('https://wa.me/971506912556?text='));
    const decoded = decodeURIComponent(checkoutWa);
    assert.ok(decoded.includes('BS-774411'));
    assert.ok(decoded.includes('Rayantazeem5@gmail.com'));
    assert.ok(decoded.includes('Fatima Zahra'));
    assert.ok(decoded.includes('fatima.client@example.com'));
    assert.ok(decoded.includes('+92 300 5544332'));
    assert.ok(decoded.includes('House 14, Block C, Gulberg'));
    assert.ok(decoded.includes('Zoya Sage Green'));
    assert.ok(decoded.includes('Rs. 13,500'));

    const emailBody = buildOrderEmailText(order);
    assert.ok(emailBody.includes('Rayantazeem5@gmail.com'));
    assert.ok(emailBody.includes('Fatima Zahra'));
    assert.ok(emailBody.includes('BS-774411'));

    const invoiceHtml = buildOrderInvoiceHtml(order);
    assert.ok(invoiceHtml.includes('Rayantazeem5@gmail.com'));
    assert.ok(invoiceHtml.includes('Brand Studio Invoice BS-774411'));
  });

  it('looks up order tracking by Order ID or international phone number', () => {
    const sample: TrackingLookupResult[] = [
      {
        orderId: 'BS-842190',
        customerName: 'Amina Tariq',
        phone: '+971 50 691 2556',
        destination: 'Dubai, UAE',
        placedDate: 'Nov 24, 2026',
        etaLabel: 'Nov 29, 2026',
        courierLabel: 'DHL Worldwide Express',
        trackingNumber: 'DHL-AE-774920184',
        stage: 3,
        itemsSummary: ['Zoya Sage Lawn (M)'],
      },
    ];

    const storedOrder: OrderRecord = {
      id: 'BS-999111',
      createdAt: '2026-11-26T10:00:00Z',
      currency: 'PKR',
      items: [makeCartItem(FIXTURE_PRODUCTS[1], 1, { stitchingOption: 'custom-stitched' })],
      shippingAddress: {
        email: 'sana@example.com',
        firstName: 'Sana',
        lastName: 'Khan',
        address1: 'Street 12, DHA',
        city: 'Lahore',
        postalCode: '54792',
        country: 'Pakistan',
        phone: '+92 300 1122334',
      },
      shippingMethod: sampleDomestic,
      paymentMethod: 'cod',
      codConfirmed: true,
      giftWrap: true,
      giftNote: 'Happy Eid!',
      subtotalPkr: 11400,
      bundleDiscountPkr: 0,
      promoDiscountPkr: 0,
      prepaidDiscountPkr: 0,
      discountPkr: 0,
      shippingPkr: 0,
      totalPkr: 11400,
      freeGiftIncluded: false,
    };

    const byId = lookupOrderTracking('bs-842190', [storedOrder], sample);
    assert.equal(byId?.orderId, 'BS-842190');
    assert.equal(byId?.stage, 3);

    const byPhone = lookupOrderTracking('971506912556', [storedOrder], sample);
    assert.equal(byPhone?.orderId, 'BS-842190');

    const byStored = lookupOrderTracking('BS-999111', [storedOrder], sample);
    assert.equal(byStored?.stage, 2); // custom stitching starts at Atelier Tailoring stage
    assert.equal(byStored?.giftNote, 'Happy Eid!');

    assert.equal(lookupOrderTracking('BS-000000', [storedOrder], sample), null);
  });

  it('computes stitching fees, filters catalog, syncs URL params, and validates forms', () => {
    const unstitched = FIXTURE_PRODUCTS[1];
    assert.equal(getStitchingFeePkr(unstitched, 'unstitched'), 0);
    assert.equal(getStitchingFeePkr(unstitched, 'standard-stitched'), 2800);
    assert.equal(getStitchingFeePkr(unstitched, 'custom-stitched'), 3800);

    const twoPiece = filterAndSortProducts(FIXTURE_PRODUCTS, {
      pieceType: '2-piece',
      fabrics: [],
      sizes: [],
      colors: [],
      sort: 'featured',
    });
    assert.equal(twoPiece.length, 1);

    const params = serializeFiltersToSearchParams({
      wearType: 'unstitched',
      pieceType: '3-piece',
      fabrics: ['Khaddar'],
      sizes: ['UNSTITCHED'],
      colors: [],
      sort: 'price-asc',
    });
    const parsed = parseFiltersFromSearchParams(params);
    assert.equal(parsed.wearType, 'unstitched');
    assert.deepEqual(parsed.fabrics, ['Khaddar']);

    const rec = recommendPakistaniSize({
      heightCm: 164,
      weightKg: 58,
      fitPreference: 'regular',
    });
    assert.ok(['XS', 'S', 'M', 'L', 'XL'].includes(rec.recommendedSize));

    assert.equal(
      customStitchingMeasurementsSchema.safeParse({
        unit: 'inches',
        shirtLength: '44',
        chest: '38',
        waist: '32',
        sleeveLength: '22',
        shalwarLength: '39',
      }).success,
      true
    );

    assert.equal(
      validateShippingAddress({
        email: 'amina@example.com',
        firstName: 'Amina',
        lastName: 'Tariq',
        address1: 'Downtown Dubai',
        city: 'Dubai',
        postalCode: '00000',
        country: 'United Arab Emirates',
        phone: '+971 50 691 2556',
      }).success,
      true
    );

    const parsedAdmin = adminNewProductSchema.safeParse({
      title: 'Amna Sage Lawn 3-Piece Shalwar Kameez',
      subtitle: 'Embroidered botanical lawn suit with organza dupatta',
      category: 'stitched',
      wearType: 'stitched',
      pieceType: '3-piece',
      fabric: 'Lawn',
      occasion: 'Festive / Eid',
      pricePkr: 14500,
      colorName: 'Sage Green',
      colorHex: '#0F3D2E',
      material: '100% Combed Lawn',
      imageSrc: '/img/zoya.jpg',
      statusTag: 'NEW',
    });
    assert.equal(parsedAdmin.success, true);
    if (parsedAdmin.success) {
      const created = buildProductFromAdminInput(parsedAdmin.data);
      const effective = buildEffectiveCatalog(
        FIXTURE_PRODUCTS,
        [created],
        { [FIXTURE_PRODUCTS[0].id]: 14900 },
        {},
        []
      );
      assert.equal(effective[0].id, created.id);
      assert.equal(effective.find((p) => p.id === FIXTURE_PRODUCTS[0].id)?.pricePkr, 14900);
    }
  });
});
