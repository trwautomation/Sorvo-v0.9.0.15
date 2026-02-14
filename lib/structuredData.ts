import type { ShippingConfig, ReturnPolicyConfig } from './storefrontSeo';
import { normalizeMetafields, type Metafield } from './metafields';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://sorvo.store';
const SITE_NAME = 'Sorvo';

/**
 * Enhanced Product Structured Data Types
 *
 * Data sources:
 * - Product/Variant: Shopify Storefront API
 * - Shipping/Returns config: Shopify shop metafields (storefront_seo namespace)
 * - Reviews/Ratings: Judge.me metafields in Shopify (judgeme namespace)
 * - Refund policy URL: Shopify shop policies
 */

export interface ProductVariantForSchema {
  id: string;
  sku?: string | null;
  price: {
    amount: string;
    currencyCode: string;
  };
  compareAtPrice?: {
    amount: string;
    currencyCode: string;
  } | null;
  availableForSale: boolean;
}

export interface ProductForSchema {
  id: string;
  handle: string;
  title: string;
  description: string;
  vendor?: string;
  images?: {
    edges: Array<{
      node: {
        url: string;
        altText: string | null;
      };
    }>;
  };
  metafields?: Array<Metafield | null> | null;
}

export interface JudgeMeAggregate {
  totalCount: number;
  averageRating: number;
}

export interface JudgeMeReview {
  id: string;
  rating: number;
  title: string;
  body: string;
  reviewer: string;
  created_at: string;
}

export interface ProductStructuredDataInput {
  product: ProductForSchema;
  variant: ProductVariantForSchema;
  shippingConfig?: ShippingConfig;
  returnPolicyConfig?: ReturnPolicyConfig;
  refundPolicyUrl?: string;
  reviews?: JudgeMeReview[];
  aggregate?: JudgeMeAggregate | null;
}

function extractVariantNumericId(gid: string): string {
  const match = gid.match(/\/ProductVariant\/(\d+)$/);
  return match ? match[1] : gid;
}

function buildShippingDetails(config: ShippingConfig) {
  if (!config.region || config.price === undefined || !config.currency) {
    return undefined;
  }

  const shippingDetails: Record<string, unknown> = {
    '@type': 'OfferShippingDetails',
    shippingDestination: {
      '@type': 'DefinedRegion',
      addressCountry: config.region,
    },
    shippingRate: {
      '@type': 'MonetaryAmount',
      value: config.price.toFixed(2),
      currency: config.currency,
    },
  };

  if (config.minDeliveryDays !== undefined && config.maxDeliveryDays !== undefined) {
    shippingDetails.deliveryTime = {
      '@type': 'ShippingDeliveryTime',
      handlingTime: {
        '@type': 'QuantitativeValue',
        minValue: 0,
        maxValue: 1,
        unitCode: 'DAY',
      },
      transitTime: {
        '@type': 'QuantitativeValue',
        minValue: config.minDeliveryDays,
        maxValue: config.maxDeliveryDays,
        unitCode: 'DAY',
      },
    };
  }

  return shippingDetails;
}

function buildMerchantReturnPolicy(
  config: ReturnPolicyConfig,
  refundPolicyUrl?: string
) {
  if (config.windowDays === undefined) {
    return undefined;
  }

  const returnPolicy: Record<string, unknown> = {
    '@type': 'MerchantReturnPolicy',
    applicableCountry: 'NL',
    returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
    merchantReturnDays: config.windowDays,
  };

  if (refundPolicyUrl) {
    returnPolicy.merchantReturnLink = refundPolicyUrl;
  }

  if (config.isFree !== undefined) {
    returnPolicy.returnFees = config.isFree
      ? 'https://schema.org/FreeReturn'
      : 'https://schema.org/ReturnShippingFees';
  }

  if (config.method) {
    const methodMap: Record<string, string> = {
      by_mail: 'https://schema.org/ReturnByMail',
      in_store: 'https://schema.org/ReturnInStore',
      at_kiosk: 'https://schema.org/ReturnAtKiosk',
    };
    returnPolicy.returnMethod = methodMap[config.method];
  }

  return returnPolicy;
}

function extractJudgeMeMetafields(metafields?: Array<Metafield | null> | null): {
  rating: number | null;
  count: number | null;
} {
  if (!metafields) {
    return { rating: null, count: null };
  }

  const normalizedMetafields = normalizeMetafields(metafields);

  const ratingField = normalizedMetafields.find(
    (m) => m.namespace === 'judgeme' && m.key === 'rating'
  );
  const countField = normalizedMetafields.find(
    (m) => m.namespace === 'judgeme' && m.key === 'rating_count'
  );

  let rating: number | null = null;
  let count: number | null = null;

  if (ratingField?.value) {
    const parsed = parseFloat(String(ratingField.value));
    if (!isNaN(parsed) && isFinite(parsed) && parsed >= 1 && parsed <= 5) {
      rating = parsed;
    }
  }

  if (countField?.value) {
    const parsed = parseInt(String(countField.value), 10);
    if (!isNaN(parsed) && isFinite(parsed) && parsed >= 1) {
      count = parsed;
    }
  }

  return { rating, count };
}

function buildAggregateRating(rating: number, count: number) {
  const clampedRating = Math.max(1, Math.min(5, rating));
  return {
    '@type': 'AggregateRating',
    ratingValue: clampedRating.toFixed(1),
    reviewCount: count,
    bestRating: 5,
    worstRating: 1,
  };
}

function buildReviews(reviews: JudgeMeReview[]) {
  return reviews.map((review) => ({
    '@type': 'Review',
    author: {
      '@type': 'Person',
      name: review.reviewer,
    },
    datePublished: review.created_at.split('T')[0],
    reviewRating: {
      '@type': 'Rating',
      ratingValue: review.rating,
      bestRating: 5,
      worstRating: 1,
    },
    reviewBody: review.body,
  }));
}

export function generateProductStructuredData(input: ProductStructuredDataInput) {
  const { product, variant, shippingConfig, returnPolicyConfig, refundPolicyUrl, reviews, aggregate } = input;

  const productUrl = `${SITE_URL}/producten/${product.handle}`;
  const imageUrl = product.images?.edges?.[0]?.node?.url;

  const sku = variant.sku && variant.sku.trim() !== ''
    ? variant.sku
    : extractVariantNumericId(variant.id);

  const availability = variant.availableForSale
    ? 'https://schema.org/InStock'
    : 'https://schema.org/OutOfStock';

  const normalizedMetafields = normalizeMetafields(product.metafields);
  const saleEndsAt = normalizedMetafields.find((m) => m.key === 'sale_ends_at')?.value;

  const offer: Record<string, unknown> = {
    '@type': 'Offer',
    url: productUrl,
    priceCurrency: variant.price.currencyCode,
    price: parseFloat(variant.price.amount).toFixed(2),
    availability,
    seller: {
      '@type': 'Organization',
      name: SITE_NAME,
    },
  };

  if (saleEndsAt) {
    try {
      const date = new Date(saleEndsAt);
      if (!isNaN(date.getTime())) {
        offer.priceValidUntil = date.toISOString().split('T')[0];
      }
    } catch {
      // Invalid date, omit priceValidUntil
    }
  }

  if (shippingConfig) {
    const shippingDetails = buildShippingDetails(shippingConfig);
    if (shippingDetails) {
      offer.shippingDetails = shippingDetails;
    }
  }

  if (returnPolicyConfig) {
    const returnPolicy = buildMerchantReturnPolicy(returnPolicyConfig, refundPolicyUrl);
    if (returnPolicy) {
      offer.hasMerchantReturnPolicy = returnPolicy;
    }
  }

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.description || `${product.title} from ${SITE_NAME}`,
    url: productUrl,
    image: imageUrl || `${SITE_URL}/logo.svg`,
    sku,
    offers: offer,
  };

  if (product.vendor) {
    schema.brand = {
      '@type': 'Brand',
      name: product.vendor,
    };
  }

  const { rating: metafieldRating, count: metafieldCount } = extractJudgeMeMetafields(product.metafields);

  let finalRating: number | null = null;
  let finalCount: number | null = null;

  if (metafieldRating !== null && metafieldCount !== null) {
    finalRating = metafieldRating;
    finalCount = metafieldCount;
  } else if (aggregate && aggregate.averageRating >= 1 && aggregate.averageRating <= 5 && aggregate.totalCount >= 1) {
    finalRating = aggregate.averageRating;
    finalCount = aggregate.totalCount;
  }

  if (finalRating !== null && finalCount !== null) {
    schema.aggregateRating = buildAggregateRating(finalRating, finalCount);

    if (reviews && reviews.length > 0) {
      schema.review = buildReviews(reviews);
    }
  }

  return schema;
}

interface ProductSchemaData {
  id: string;
  title: string;
  description: string;
  handle: string;
  vendor?: string;
  images?: {
    edges: Array<{
      node: {
        url: string;
        altText: string | null;
      };
    }>;
  };
  variants?: {
    edges: Array<{
      node: {
        id: string;
        sku?: string | null;
        price: {
          amount: string;
          currencyCode: string;
        };
        availableForSale: boolean;
      };
    }>;
  };
  priceRange?: {
    minVariantPrice: {
      amount: string;
      currencyCode: string;
    };
    maxVariantPrice: {
      amount: string;
      currencyCode: string;
    };
  };
}

interface BreadcrumbItem {
  name: string;
  url: string;
}

interface CollectionSchemaData {
  title: string;
  description?: string;
  handle?: string;
  products: Array<{
    handle: string;
    title: string;
  }>;
  page?: number;
  itemsPerPage?: number;
}

export function generateOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.svg`,
    sameAs: [],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'Customer Service',
      availableLanguage: 'Dutch',
    },
  };
}

export function generateWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/producten?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function generateFAQSchema(faqs: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function generateProductSchema(product: ProductSchemaData) {
  const productUrl = `${SITE_URL}/producten/${product.handle}`;
  const imageUrl = product.images?.edges?.[0]?.node?.url;
  const firstVariant = product.variants?.edges?.[0]?.node;

  const price = product.priceRange?.minVariantPrice || firstVariant?.price;
  const availability = firstVariant?.availableForSale !== false
    ? 'https://schema.org/InStock'
    : 'https://schema.org/OutOfStock';

  const schema: any = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.description || `${product.title} from ${SITE_NAME}`,
    url: productUrl,
    image: imageUrl || `${SITE_URL}/logo.svg`,
  };

  if (product.vendor) {
    schema.brand = {
      '@type': 'Brand',
      name: product.vendor,
    };
  }

  if (firstVariant?.sku) {
    schema.sku = firstVariant.sku;
  }

  if (price) {
    schema.offers = {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: price.currencyCode,
      price: parseFloat(price.amount).toFixed(2),
      availability,
      seller: {
        '@type': 'Organization',
        name: SITE_NAME,
      },
    };
  }

  return schema;
}

export function generateBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function generateCollectionPageSchema(collection: CollectionSchemaData) {
  const page = collection.page || 1;
  const itemsPerPage = collection.itemsPerPage || 48;
  const basePosition = (page - 1) * itemsPerPage;

  const collectionUrl = (collection.handle && collection.handle !== 'all-products' && collection.handle !== 'alle-producten')
    ? `${SITE_URL}/producten?collectie=${collection.handle}`
    : `${SITE_URL}/producten`;

  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: collection.title,
    description: collection.description || `Browse ${collection.title} from ${SITE_NAME}`,
    url: collectionUrl,
    mainEntity: {
      '@type': 'ItemList',
      itemListOrder: 'https://schema.org/ItemListOrderAscending',
      numberOfItems: collection.products.length,
      itemListElement: collection.products.map((product, index) => ({
        '@type': 'ListItem',
        position: basePosition + index + 1,
        url: `${SITE_URL}/producten/${product.handle}`,
        name: product.title,
      })),
    },
  };
}
