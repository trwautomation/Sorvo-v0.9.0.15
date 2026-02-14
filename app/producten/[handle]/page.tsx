import Link from 'next/link';
import { Metadata } from 'next';
import { shopifyFetch } from '@/lib/shopify';
import { PRODUCT_BY_HANDLE_QUERY } from '@/lib/queries';
import { ProductDetailClient } from './ProductDetailClient';
import { generateProductMetadata } from '@/lib/seo';
import { generateProductStructuredData, generateBreadcrumbSchema } from '@/lib/structuredData';
import { getStorefrontSeoConfig } from '@/lib/storefrontSeo';
import { getRefundPolicy } from '@/lib/shopifyPolicies';
import { normalizeMetafields, type Metafield } from '@/lib/metafields';

export const dynamic = 'force-dynamic';

interface ProductVariant {
  id: string;
  title: string;
  price: {
    amount: string;
    currencyCode: string;
  };
  compareAtPrice?: {
    amount: string;
    currencyCode: string;
  } | null;
  availableForSale: boolean;
  selectedOptions: Array<{
    name: string;
    value: string;
  }>;
  image?: {
    url: string;
    altText: string | null;
  } | null;
  sku?: string | null;
  weight?: number | null;
  weightUnit?: string | null;
}

interface Product {
  id: string;
  handle: string;
  title: string;
  description: string;
  descriptionHtml: string;
  vendor: string;
  productType: string;
  tags: string[];
  images: {
    edges: Array<{
      node: {
        url: string;
        altText: string | null;
      };
    }>;
  };
  variants: {
    edges: Array<{
      node: ProductVariant;
    }>;
  };
  priceRange: {
    minVariantPrice: {
      amount: string;
      currencyCode: string;
    };
    maxVariantPrice: {
      amount: string;
      currencyCode: string;
    };
  };
  compareAtPriceRange?: {
    minVariantPrice: {
      amount: string;
      currencyCode: string;
    };
    maxVariantPrice: {
      amount: string;
      currencyCode: string;
    };
  } | null;
  metafields: (Metafield | null)[] | null;
}

interface ProductResponse {
  product: Product | null;
}

export async function generateMetadata({
  params,
}: {
  params: { handle: string };
}): Promise<Metadata> {
  try {
    const data = await shopifyFetch<ProductResponse>({
      query: PRODUCT_BY_HANDLE_QUERY,
      variables: { handle: params.handle },
    });

    if (!data.product) {
      return {
        title: 'Product Not Found',
        robots: {
          index: false,
          follow: true,
        },
      };
    }

    return generateProductMetadata(data.product);
  } catch (error) {
    console.error('Error generating product metadata:', error);
    return {
      title: 'Product',
      robots: {
        index: false,
        follow: true,
      },
    };
  }
}

export default async function ProductPage({
  params,
}: {
  params: { handle: string };
}) {
  let product: Product | null = null;
  let error: string | null = null;
  let reviews: Array<{
    id: string;
    rating: number;
    title: string;
    body: string;
    reviewer: string;
    created_at: string;
    photos: string[];
  }> = [];
  let reviewAggregate: { totalCount: number; averageRating: number } | null = null;

  try {
    const data = await shopifyFetch<ProductResponse>({
      query: PRODUCT_BY_HANDLE_QUERY,
      variables: { handle: params.handle },
    });
    product = data.product;

    if (product) {
      if (process.env.NODE_ENV !== 'production') {
        console.log(`Product ${params.handle}:`, {
          title: product.title,
          description: product.description?.slice(0, 100),
          descriptionHtml: product.descriptionHtml?.slice(0, 100),
          imageCount: product.images.edges.length,
          variantCount: product.variants.edges.length,
          variants: product.variants.edges.map(v => ({
            title: v.node.title,
            hasImage: !!v.node.image,
            imageUrl: v.node.image?.url?.slice(0, 50)
          }))
        });
      }

      try {
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

        if (!baseUrl) {
          throw new Error('NEXT_PUBLIC_BASE_URL is not set');
        }

        const reviewsUrl = new URL('/api/judgeme/reviews', baseUrl);
        reviewsUrl.searchParams.set('shopifyId', product.id);

        const reviewsResponse = await fetch(reviewsUrl.toString(), {
          cache: 'no-store',
        });

        if (reviewsResponse.ok) {
          const reviewsData = await reviewsResponse.json();
          reviews = reviewsData.reviews || [];
          reviewAggregate = reviewsData.aggregate || null;

          if (process.env.NODE_ENV !== 'production') {
            console.log('[Judge.me SSR]', {
              productId: product.id,
              aggregate: reviewAggregate,
              reviewsLength: reviews.length,
            });
          }
        } else {
          console.warn('Failed to fetch Judge.me reviews:', reviewsResponse.status);
        }
      } catch (reviewsErr) {
        console.warn('Judge.me reviews fetch error:', reviewsErr);
      }
    }
  } catch (err) {
    error = err instanceof Error ? err.message : 'Failed to load product';
    console.error('Product error:', err);
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="max-w-md text-center space-y-4">
          <h1 className="text-2xl font-bold text-red-600">Error Loading Product</h1>
          <p className="text-graphite/70">{error}</p>
          <Link href="/producten" className="inline-block text-graphite hover:underline">
            Terug naar Producten
          </Link>
        </div>
      </div>
    );
  }

  if (!product) {
    if (process.env.NODE_ENV !== 'production') {
      console.log('[Product Detail] Product not found:', params.handle);
    }
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="max-w-md text-center space-y-4">
          <h1 className="text-2xl font-bold text-graphite">Product Not Found</h1>
          <p className="text-graphite/70">The product you are looking for does not exist or is no longer available.</p>
          <Link href="/producten" className="inline-block text-graphite hover:underline">
            Terug naar Producten
          </Link>
        </div>
      </div>
    );
  }

  const images = product.images.edges.map(edge => edge.node);
  const firstVariant = product.variants.edges[0]?.node;

  const variantOptions = product.variants.edges.reduce((acc, { node }) => {
    node.selectedOptions.forEach(option => {
      const existing = acc.find(o => o.name === option.name);
      if (existing) {
        if (!existing.values.includes(option.value)) {
          existing.values.push(option.value);
        }
      } else {
        acc.push({ name: option.name, values: [option.value] });
      }
    });
    return acc;
  }, [] as Array<{ name: string; values: string[] }>);

  const hasMultipleVariants = variantOptions.length > 0 &&
    variantOptions.some(opt => opt.values.length > 1);

  const normalizedMetafields = normalizeMetafields(product.metafields);
  const metafieldsMap = normalizedMetafields.reduce((acc, field) => {
    acc[field.key] = field.value;
    return acc;
  }, {} as Record<string, string>);

  if (process.env.NODE_ENV !== 'production') {
    const judgeMeRating = normalizedMetafields.find(
      (m) => m.namespace === 'judgeme' && m.key === 'rating'
    );
    const judgeMeCount = normalizedMetafields.find(
      (m) => m.namespace === 'judgeme' && m.key === 'rating_count'
    );

    console.log('[Judge.me Metafields for Structured Data]', {
      handle: params.handle,
      judgeMeRatingValue: judgeMeRating?.value,
      judgeMeRatingType: typeof judgeMeRating?.value,
      judgeMeCountValue: judgeMeCount?.value,
      judgeMeCountType: typeof judgeMeCount?.value,
    });
  }

  const [seoConfig, refundPolicy] = await Promise.all([
    getStorefrontSeoConfig(),
    getRefundPolicy(),
  ]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://sorvo.store';

  const productSchema = generateProductStructuredData({
    product: {
      id: product.id,
      handle: product.handle,
      title: product.title,
      description: product.description,
      vendor: product.vendor,
      images: product.images,
      metafields: product.metafields,
    },
    variant: firstVariant,
    shippingConfig: seoConfig.shipping,
    returnPolicyConfig: seoConfig.returnPolicy,
    refundPolicyUrl: refundPolicy?.url,
    reviews: reviews,
    aggregate: reviewAggregate,
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: siteUrl },
    { name: 'Producten', url: `${siteUrl}/producten` },
    { name: product.title, url: `${siteUrl}/producten/${params.handle}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <ProductDetailClient
        product={product}
        images={images}
        firstVariant={firstVariant}
        variantOptions={variantOptions}
        hasMultipleVariants={hasMultipleVariants}
        metafields={metafieldsMap}
        handle={params.handle}
        reviews={reviews}
      />
    </>
  );
}
