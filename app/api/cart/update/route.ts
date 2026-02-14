/**
 * POST /api/cart/update
 *
 * Updates line item quantities in an existing cart.
 * Requires cartId and lines with id and quantity.
 *
 * Request body:
 *   { cartId: string; lines: Array<{ id: string; quantity: number }> }
 *
 * Response:
 *   { id: string; totalQuantity: number; checkoutUrl: string; lines: [...] }
 */

import { NextRequest, NextResponse } from 'next/server';
import { shopifyFetch } from '@/lib/shopify';
import { CART_LINES_UPDATE_MUTATION } from '@/lib/queries';

export const dynamic = 'force-dynamic';

interface CartLineUpdate {
  id: string;
  quantity: number;
}

interface CartUpdateInput {
  cartId: string;
  lines: CartLineUpdate[];
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { cartId, lines }: CartUpdateInput = body;

    if (!cartId || !lines || lines.length === 0) {
      return NextResponse.json(
        { error: 'cartId and lines are required' },
        { status: 400 }
      );
    }

    const data = await shopifyFetch({
      query: CART_LINES_UPDATE_MUTATION,
      variables: {
        cartId,
        lines,
      },
    });

    if (data.cartLinesUpdate.userErrors?.length > 0) {
      return NextResponse.json(
        { error: data.cartLinesUpdate.userErrors[0].message },
        { status: 400 }
      );
    }

    const cart = data.cartLinesUpdate.cart;

    if (!cart) {
      return NextResponse.json(
        { error: 'Failed to update cart' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      id: cart.id,
      totalQuantity: cart.totalQuantity,
      checkoutUrl: cart.checkoutUrl,
      lines: cart.lines.edges.map((edge: any) => edge.node),
    });
  } catch (error) {
    console.error('Cart update error:', error);
    return NextResponse.json(
      { error: 'Failed to update cart' },
      { status: 500 }
    );
  }
}
