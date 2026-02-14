import Link from 'next/link';
import { Metadata } from 'next';
import { shopifyFetch } from '@/lib/shopify';
import { PRODUCTS_QUERY, COLLECTIONS_QUERY, PRODUCTS_BY_COLLECTION_QUERY } from '@/lib/queries';
import { ProductsClient } from './ProductsClient';
import { generateCollectionMetadata } from '@/lib/seo';
import { generateCollectionPageSchema } from '@/lib/structuredData';

export const dynamic = 'force-dynamic';

interface ProductNode {
  id: string;
  handle: string;
  title: string;
  description: string;
  createdAt: string;
  totalInventory: number;
  featuredImage: {
    url: string;
    altText: string | null;
  } | null;
  variants: {
    edges: Array<{
      node: {
        price: {
          amount: string;
          currencyCode: string;
        };
        compareAtPrice?: {
          amount: string;
          currencyCode: string;
        } | null;
      };
    }>;
  };
  priceRange: {
    minVariantPrice: {
      amount: string;
      currencyCode: string;
    };
  };
  compareAtPriceRange?: {
    minVariantPrice: {
      amount: string;
      currencyCode: string;
    };
  } | null;
}

interface Collection {
  id: string;
  handle: string;
  title: string;
  description: string;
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
      node: Collection;
    }>;
  };
}

interface ProductsByCollectionResponse {
  collection: {
    id: string;
    title: string;
    description: string;
    products: {
      edges: Array<{
        node: ProductNode;
      }>;
    };
  };
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: { collectie?: string; page?: string };
}): Promise<Metadata> {
  const currentPage = Math.max(1, parseInt(searchParams.page || '1', 10));
  const collection = searchParams.collectie;

  if (collection && collection !== 'all-products' && collection !== 'alle-producten') {
    try {
      const collectionData = await shopifyFetch<ProductsByCollectionResponse>({
        query: PRODUCTS_BY_COLLECTION_QUERY,
        variables: { handle: collection, first: 1 },
      });

      if (collectionData.collection) {
        const basePath = `/producten?collectie=${collection}`;
        const pathWithPage = currentPage > 1 ? `${basePath}&page=${currentPage}` : basePath;

        return generateCollectionMetadata({
          title: collectionData.collection.title,
          description: collectionData.collection.description,
          handle: collection,
          path: pathWithPage,
          page: currentPage,
        });
      }
    } catch (error) {
      console.error('Error generating collection metadata:', error);
    }
  }

  const basePath = '/producten';
  const pathWithPage = currentPage > 1 ? `${basePath}?page=${currentPage}` : basePath;

  return generateCollectionMetadata({
    title: 'Producten',
    description: 'Verken onze geselecteerde collectie van woon- en levensproducten.',
    path: pathWithPage,
    page: currentPage,
  });
}

const ITEMS_PER_PAGE = 48;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: { collectie?: string; page?: string };
}) {
  let allProducts: ProductNode[] = [];
  let collections: Collection[] = [];
  let error: string | null = null;
  const rawCollection = searchParams.collectie;
  const selectedCollection = (rawCollection === 'all-products' || rawCollection === 'alle-producten') ? undefined : rawCollection;
  const currentPage = Math.max(1, parseInt(searchParams.page || '1', 10));

  try {
    const collectionsData = await shopifyFetch<CollectionsResponse>({
      query: COLLECTIONS_QUERY,
      variables: { first: 20 },
    });
    collections = collectionsData.collections.edges.map((edge) => edge.node);

    if (selectedCollection) {
      const collectionData = await shopifyFetch<ProductsByCollectionResponse>({
        query: PRODUCTS_BY_COLLECTION_QUERY,
        variables: { handle: selectedCollection, first: 250 },
      });
      allProducts = collectionData.collection.products.edges.map((edge) => edge.node);
    } else {
      const productsData = await shopifyFetch<ProductsResponse>({
        query: PRODUCTS_QUERY,
        variables: { first: 250 },
      });
      allProducts = productsData.products.edges.map((edge) => edge.node);
    }
  } catch (err) {
    error = err instanceof Error ? err.message : 'Failed to load products';
    console.error('Catalog error:', err);
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="max-w-md text-center space-y-4">
          <h1 className="text-2xl font-bold text-red-600">Fout bij Laden van Producten</h1>
          <p className="text-graphite/70">{error}</p>
          <Link href="/" className="inline-block text-graphite hover:underline">
            Terug naar Home
          </Link>
        </div>
      </div>
    );
  }

  if (allProducts.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold text-graphite">Geen Producten Gevonden</h1>
          <p className="text-graphite/70">Kom binnenkort terug voor nieuwe producten</p>
          <Link href="/" className="inline-block text-graphite hover:underline">
            Terug naar Home
          </Link>
        </div>
      </div>
    );
  }

  const totalPages = Math.ceil(allProducts.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedProducts = allProducts.slice(startIndex, endIndex);

  const currentCollection = collections.find(c => c.handle === selectedCollection);
  const collectionSchema = generateCollectionPageSchema({
    title: currentCollection?.title || 'Producten',
    description: currentCollection?.description,
    handle: selectedCollection,
    products: paginatedProducts.map(p => ({ handle: p.handle, title: p.title })),
    page: currentPage,
    itemsPerPage: ITEMS_PER_PAGE,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      <ProductsClient
        products={paginatedProducts}
        collections={collections}
        selectedCollection={selectedCollection}
        currentPage={currentPage}
        totalPages={totalPages}
      />
    </>
  );
}
