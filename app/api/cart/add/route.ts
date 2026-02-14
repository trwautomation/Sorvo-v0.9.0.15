/**
 * POST /api/cart/add
 *
 * Adds line items to an existing cart.
 * Requires cartId in request body.
 *
 * Request body:
 *   { cartId: string; lines: Array<{ merchandiseId: string; quantity: number }> }
 *
 * Response:
 *   { id: string; totalQuantity: number; checkoutUrl: string; lines: [...] }
 */

import { NextRequest, NextResponse } from 'next/server';
import { shopifyFetch } from '@/lib/shopify';
import { CART_LINES_ADD_MUTATION } from '@/lib/queries';

export const dynamic = 'force-dynamic';

interface CartLine {
  merchandiseId: string;
  quantity: number;
}

interface CartAddInput {
  cartId: string;
  lines: CartLine[];
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { cartId, lines }: CartAddInput = body;

    if (!cartId || !lines || lines.length === 0) {
      return NextResponse.json(
        { error: 'cartId and lines are required' },
        { status: 400 }
      );
    }

    const data = await shopifyFetch({
      query: CART_LINES_ADD_MUTATION,
      variables: {
        cartId,
        lines,
      },
    });

    if (data.cartLinesAdd.userErrors?.length > 0) {
      return NextResponse.json(
        { error: data.cartLinesAdd.userErrors[0].message },
        { status: 400 }
      );
    }

    const cart = data.cartLinesAdd.cart;

    if (!cart) {
      return NextResponse.json(
        { error: 'Failed to add items to cart' },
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
    console.error('Cart add error:', error);
    return NextResponse.json(
      { error: 'Failed to add items to cart' },
      { status: 500 }
    );
  }
}
