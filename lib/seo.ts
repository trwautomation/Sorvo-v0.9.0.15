import { Metadata } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://sorvo.store';
const SITE_NAME = 'Sorvo';

interface ProductData {
  title: string;
  description: string;
  vendor?: string;
  handle: string;
  images?: {
    edges: Array<{
      node: {
        url: string;
        altText: string | null;
      };
    }>;
  };
  priceRange?: {
    minVariantPrice: {
      amount: string;
      currencyCode: string;
    };
  };
}

interface CollectionData {
  title?: string;
  description?: string;
  handle?: string;
}

function truncateDescription(description: string, maxLength: number = 155): string {
  if (!description || description.length <= maxLength) {
    return description || '';
  }

  const truncated = description.slice(0, maxLength);
  const lastSpace = truncated.lastIndexOf(' ');

  return lastSpace > 0 ? truncated.slice(0, lastSpace) + '...' : truncated + '...';
}

export function generatePageMetadata(
  title: string,
  description: string,
  path: string,
  options?: {
    noIndex?: boolean;
    imageUrl?: string;
  }
): Metadata {
  const pageUrl = `${SITE_URL}${path}`;
  const defaultImage = `${SITE_URL}/og-image.png`;

  return {
    title,
    description,
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: pageUrl,
      siteName: SITE_NAME,
      type: 'website',
      locale: 'nl_NL',
      images: [
        {
          url: options?.imageUrl || defaultImage,
          width: 1200,
          height: 630,
          alt: title,
        }
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [options?.imageUrl || defaultImage],
    },
    alternates: {
      canonical: pageUrl,
    },
    robots: {
      index: !options?.noIndex,
      follow: true,
    },
  };
}

export function generateProductMetadata(product: ProductData): Metadata {
  const brand = product.vendor || SITE_NAME;
  const description = truncateDescription(product.description);
  const productUrl = `${SITE_URL}/producten/${product.handle}`;

  const imageUrl = product.images?.edges?.[0]?.node?.url || `${SITE_URL}/og-image.png`;
  const imageAlt = product.images?.edges?.[0]?.node?.altText || product.title;

  const price = product.priceRange?.minVariantPrice;
  const priceText = price
    ? `${parseFloat(price.amount).toFixed(2)} ${price.currencyCode}`
    : '';

  const ogTitle = product.vendor && product.vendor !== SITE_NAME
    ? `${product.title} | ${brand}`
    : `${product.title} | ${SITE_NAME}`;

  return {
    title: product.title,
    description: description || `Shop ${product.title} from ${brand}`,
    openGraph: {
      title: ogTitle,
      description: description || `Shop ${product.title} from ${brand}`,
      url: productUrl,
      siteName: SITE_NAME,
      type: 'website',
      locale: 'nl_NL',
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 1200,
          alt: imageAlt,
        }
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description: description || `Shop ${product.title} from ${brand}`,
      images: [imageUrl],
    },
    alternates: {
      canonical: productUrl,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export function generateCollectionMetadata(
  options: CollectionData & { path?: string; page?: number }
): Metadata {
  const title = options.title || 'Products';
  const description = options.description
    ? truncateDescription(options.description)
    : 'Explore our curated collection of home and living products.';

  const collectionPath = options.path || '/producten';
  const collectionUrl = `${SITE_URL}${collectionPath}`;
  const defaultImage = `${SITE_URL}/og-image.png`;

  let canonicalUrl = collectionUrl;
  if (options.page === 1) {
    const url = new URL(collectionUrl);
    url.searchParams.delete('page');
    canonicalUrl = url.toString();
  }

  return {
    title,
    description,
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: collectionUrl,
      siteName: SITE_NAME,
      type: 'website',
      locale: 'nl_NL',
      images: [
        {
          url: defaultImage,
          width: 1200,
          height: 630,
          alt: title,
        }
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [defaultImage],
    },
    alternates: {
      canonical: canonicalUrl,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}
