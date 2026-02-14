import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { shopifyFetch } from '@/lib/shopify';
import { CART_QUERY } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const cartId = cookies().get('cart_id')?.value;

    if (!cartId) {
      return NextResponse.json(
        { error: 'No cart found' },
        { status: 404 }
      );
    }

    const data = await shopifyFetch({
      query: CART_QUERY,
      variables: { id: cartId },
    });

    const cart = data.cart;

    if (!cart || !cart.checkoutUrl) {
      return NextResponse.json(
        { error: 'Cart not found or checkout unavailable' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      checkoutUrl: cart.checkoutUrl,
    });
  } catch (error) {
    console.error('Checkout error:', error);
    return NextResponse.json(
      { error: 'Failed to get checkout URL' },
      { status: 500 }
    );
  }
}
