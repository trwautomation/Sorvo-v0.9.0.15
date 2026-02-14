/**
 * POST /api/cart/create
 *
 * Creates a new Shopify cart with optional initial line items.
 * Sets the cart ID in an HttpOnly cookie for server-side tracking.
 *
 * Request body:
 *   { lines?: Array<{ merchandiseId: string; quantity: number }> }
 *
 * Response:
 *   { id: string; totalQuantity: number; checkoutUrl: string; lines: [...] }
 */

import { NextRequest, NextResponse } from 'next/server';
import { shopifyFetch } from '@/lib/shopify';
import { CART_CREATE_MUTATION } from '@/lib/queries';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

interface CartLine {
  merchandiseId: string;
  quantity: number;
}

interface CartCreateInput {
  lines?: CartLine[];
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { lines = [] }: CartCreateInput = body;

    const data = await shopifyFetch({
      query: CART_CREATE_MUTATION,
      variables: {
        input: { lines },
      },
    });

    if (data.cartCreate.userErrors?.length > 0) {
      return NextResponse.json(
        { error: data.cartCreate.userErrors[0].message },
        { status: 400 }
      );
    }

    const cart = data.cartCreate.cart;

    if (!cart) {
      return NextResponse.json(
        { error: 'Failed to create cart' },
        { status: 500 }
      );
    }

    cookies().set('cart_id', cart.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
    });

    return NextResponse.json({
      id: cart.id,
      totalQuantity: cart.totalQuantity,
      checkoutUrl: cart.checkoutUrl,
      lines: cart.lines.edges.map((edge: any) => edge.node),
    });
  } catch (error) {
    console.error('Cart create error:', error);
    return NextResponse.json(
      { error: 'Failed to create cart' },
      { status: 500 }
    );
  }
}
