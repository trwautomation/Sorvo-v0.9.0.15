/**
 * GET /api/cart?id={cartId}
 *
 * Retrieves a cart by ID.
 * Query param: id (cart ID from Shopify)
 *
 * Response:
 *   { id: string; totalQuantity: number; checkoutUrl: string; lines: [...] }
 */

import { NextRequest, NextResponse } from 'next/server';
import { shopifyFetch } from '@/lib/shopify';
import { CART_QUERY } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const cartId = searchParams.get('id');

    if (!cartId) {
      return NextResponse.json(
        { error: 'Cart ID is required' },
        { status: 400 }
      );
    }

    const data = await shopifyFetch({
      query: CART_QUERY,
      variables: { id: cartId },
    });

    const cart = data.cart;

    if (!cart) {
      return NextResponse.json(
        { error: 'Cart not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: cart.id,
      totalQuantity: cart.totalQuantity,
      checkoutUrl: cart.checkoutUrl,
      lines: cart.lines.edges.map((edge: any) => edge.node),
    });
  } catch (error) {
    console.error('Cart fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cart' },
      { status: 500 }
    );
  }
}
