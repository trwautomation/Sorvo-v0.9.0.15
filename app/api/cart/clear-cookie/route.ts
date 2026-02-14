import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    cookies().delete('cart_id');

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to clear cart cookie:', error);
    return NextResponse.json(
      { error: 'Failed to clear cart cookie' },
      { status: 500 }
    );
  }
}
