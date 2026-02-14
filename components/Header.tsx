import { shopifyFetch } from '@/lib/shopify';
import { COLLECTIONS_QUERY } from '@/lib/queries';
import { HeaderClient } from './HeaderClient';

interface Collection {
  id: string;
  handle: string;
  title: string;
  description: string;
}

interface CollectionsResponse {
  collections: {
    edges: Array<{
      node: Collection;
    }>;
  };
}

export async function Header() {
  let collections: Collection[] = [];

  try {
    const data = await shopifyFetch<CollectionsResponse>({
      query: COLLECTIONS_QUERY,
      variables: { first: 20 },
    });
    collections = data.collections.edges.map((edge) => edge.node);
  } catch (err) {
    console.error('Failed to fetch collections:', err);
  }

  return <HeaderClient collections={collections} />;
}
