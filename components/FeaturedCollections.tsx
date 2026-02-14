import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { shopifyFetch } from '@/lib/shopify';
import { COLLECTIONS_WITH_PRODUCTS_QUERY } from '@/lib/queries';
import { ProductCard } from './ProductCard';

interface ProductNode {
  id: string;
  handle: string;
  title: string;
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
}

interface CollectionWithProducts {
  id: string;
  handle: string;
  title: string;
  description: string;
  products: {
    edges: Array<{
      node: ProductNode;
    }>;
  };
}

interface CollectionsWithProductsResponse {
  collections: {
    edges: Array<{
      node: CollectionWithProducts;
    }>;
  };
}

export async function FeaturedCollections() {
  let collectionData: Array<{
    id: string;
    handle: string;
    title: string;
    description: string;
    products: ProductNode[];
  }> = [];

  try {
    const data = await shopifyFetch<CollectionsWithProductsResponse>({
      query: COLLECTIONS_WITH_PRODUCTS_QUERY,
      variables: { first: 4, productsFirst: 4 },
    });

    collectionData = data.collections.edges
      .map((edge) => ({
        id: edge.node.id,
        handle: edge.node.handle,
        title: edge.node.title,
        description: edge.node.description,
        products: edge.node.products.edges.map((productEdge) => productEdge.node),
      }))
      .filter((collection) => collection.products.length > 0);
  } catch (error) {
    console.error('Error fetching collections:', error);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
      <div className="space-y-16 lg:space-y-20">
        {collectionData.map((collection, index) => {
          return (
            <div key={collection.handle} className="space-y-6">
              <div className="space-y-3">
                <h2 className="text-2xl sm:text-3xl font-bold text-graphite">
                  {collection.title}
                </h2>
                {collection.description && (
                  <p className="text-base sm:text-lg text-graphite/70">
                    {collection.description}
                  </p>
                )}
                <div className="flex justify-end pt-1">
                  <Link
                    href={`/producten?collectie=${collection.handle}`}
                    className="group inline-flex items-center gap-2 text-sm sm:text-base font-medium text-charcoal hover:text-graphite transition-colors"
                  >
                    Bekijk alles
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>

              <div className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide gap-4 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:grid lg:grid-cols-4 lg:gap-6 lg:mx-0 lg:px-0 lg:overflow-visible lg:snap-none">
                {collection.products.map((product, productIndex) => (
                  <div
                    key={product.id}
                    className="flex-none w-[75vw] sm:w-[45vw] snap-center lg:w-auto h-auto"
                  >
                    <ProductCard
                      product={product}
                      priority={index === 0 && productIndex < 4}
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
