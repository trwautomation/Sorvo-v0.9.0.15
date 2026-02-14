import { MetadataRoute } from 'next';
import { shopifyFetch } from '@/lib/shopify';
import { PRODUCTS_QUERY, COLLECTIONS_QUERY } from '@/lib/queries';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://sorvo.store';

interface ProductNode {
  handle: string;
  createdAt: string;
}

interface CollectionNode {
  handle: string;
}

interface ProductsResponse {
  products: {
    edges: Array<{
      node: ProductNode;
    }>;
  };
}

interface CollectionsResponse {
  collections: {
    edges: Array<{
      node: CollectionNode;
    }>;
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/producten`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/over-ons`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/documenten/verzendbeleid`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/documenten/retourbeleid`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/documenten/privacybeleid`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/documenten/voorwaarden`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/documenten/faq`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.4,
    },
  ];

  let productPages: MetadataRoute.Sitemap = [];
  let collectionPages: MetadataRoute.Sitemap = [];

  try {
    const productsData = await shopifyFetch<ProductsResponse>({
      query: PRODUCTS_QUERY,
      variables: { first: 250 },
    });

    productPages = productsData.products.edges.map(({ node }) => ({
      url: `${SITE_URL}/producten/${node.handle}`,
      lastModified: node.createdAt ? new Date(node.createdAt) : new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));
  } catch (error) {
    console.error('Error fetching products for sitemap:', error);
  }

  try {
    const collectionsData = await shopifyFetch<CollectionsResponse>({
      query: COLLECTIONS_QUERY,
      variables: { first: 50 },
    });

    collectionPages = collectionsData.collections.edges
      .filter(({ node }) => node.handle !== 'all-products' && node.handle !== 'alle-producten')
      .map(({ node }) => ({
        url: `${SITE_URL}/producten?collectie=${node.handle}`,
        lastModified: new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      }));
  } catch (error) {
    console.error('Error fetching collections for sitemap:', error);
  }

  return [...staticPages, ...productPages, ...collectionPages];
}
