import { NextRequest, NextResponse } from 'next/server';
import { shopifyFetch } from '@/lib/shopify';
import { VARIANTS_BY_IDS_QUERY } from '@/lib/queries';

interface CartItemInput {
  variantId: string;
  quantity: number;
  title?: string;
  variantTitle?: string;
  image?: string;
  handle?: string;
}

interface VariantNode {
  id: string;
  title: string;
  availableForSale: boolean;
  price: {
    amount: string;
    currencyCode: string;
  };
  compareAtPrice: {
    amount: string;
    currencyCode: string;
  } | null;
  image: {
    url: string;
    altText: string | null;
  } | null;
  product: {
    id: string;
    title: string;
    handle: string;
  };
}

interface ResolvedCartItem {
  variantId: string;
  quantity: number;
  available: boolean;
  unavailableReason?: string;
  title: string;
  variantTitle: string;
  price: string;
  currencyCode: string;
  compareAtPrice: string | null;
  image: string | null;
  handle: string;
  productId: string;
}

interface ResolveResponse {
  items: ResolvedCartItem[];
  removedItems: Array<{
    variantId: string;
    title: string;
    reason: string;
  }>;
  currencyCode: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { items } = body as { items: CartItemInput[] };

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({
        items: [],
        removedItems: [],
        currencyCode: 'EUR',
      } as ResolveResponse);
    }

    const variantIds = items.map(item => item.variantId);

    const data = await shopifyFetch<{ nodes: (VariantNode | null)[] }>({
      query: VARIANTS_BY_IDS_QUERY,
      variables: {
        ids: variantIds,
      },
    });

    const resolvedItems: ResolvedCartItem[] = [];
    const removedItems: Array<{ variantId: string; title: string; reason: string }> = [];
    let currencyCode = 'EUR';

    items.forEach((cartItem, index) => {
      const variant = data.nodes[index];

      if (!variant || !variant.id) {
        removedItems.push({
          variantId: cartItem.variantId,
          title: cartItem.title || 'Unknown Product',
          reason: 'Product no longer exists',
        });
        return;
      }

      if (!variant.availableForSale) {
        removedItems.push({
          variantId: cartItem.variantId,
          title: variant.product?.title || cartItem.title || 'Unknown Product',
          reason: 'Not available',
        });
        return;
      }

      currencyCode = variant.price.currencyCode;

      resolvedItems.push({
        variantId: variant.id,
        quantity: cartItem.quantity,
        available: true,
        title: variant.product?.title || cartItem.title || 'Unknown Product',
        variantTitle: variant.title || 'Default Title',
        price: variant.price.amount,
        currencyCode: variant.price.currencyCode,
        compareAtPrice: variant.compareAtPrice?.amount || null,
        image: variant.image?.url || cartItem.image || null,
        handle: variant.product?.handle || cartItem.handle || '',
        productId: variant.product?.id || '',
      });
    });

    return NextResponse.json({
      items: resolvedItems,
      removedItems,
      currencyCode,
    } as ResolveResponse);
  } catch (error) {
    console.error('Cart resolve error:', error);
    return NextResponse.json(
      { error: 'Failed to resolve cart items' },
      { status: 500 }
    );
  }
}
