/**
 * Customer Logout Route
 *
 * ROOT CAUSE OF PREVIOUS CRASHES:
 *
 * 1. Netlify's Next.js serverless adapter has issues with NextResponse.redirect()
 *    when passed a URL object instead of a string. This caused silent function crashes
 *    with no logs appearing in Netlify, showing "Unknown error" to users.
 *    ✅ FIXED: Use string-based URLs for redirects.
 *
 * 2. Default redirect status (307 Temporary Redirect) preserves the HTTP method.
 *    Since this route is called via HTML form POST, the browser follows the redirect
 *    with POST to '/', but the homepage only handles GET, causing a 30-second timeout
 *    and 502 Bad Gateway error.
 *    ✅ FIXED: Use 303 See Other status code to change POST to GET on redirect.
 *
 * HTTP STATUS CODES:
 * - 307 Temporary Redirect: Preserves original method (POST → POST) ❌
 * - 303 See Other: Changes method to GET (POST → GET) ✅
 *
 * This route is called via native HTML form POST from AccountDisplay component:
 * <form action="/api/auth/shopify/logout" method="POST">
 */

import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://sorvo.store';

export async function POST(request: NextRequest) {
  try {
    console.log('[Logout] Starting logout process...');

    const cookieStore = cookies();

    cookieStore.delete('customer_access_token');
    cookieStore.delete('customer_refresh_token');
    cookieStore.delete('customer_id_token');

    console.log('[Logout] Cookies cleared successfully');

    const redirectUrl = BASE_URL + '/';
    console.log('[Logout] Redirecting to:', redirectUrl);
    console.log('[Logout] Using status code: 303 (See Other - POST → GET)');

    return NextResponse.redirect(redirectUrl, 303);
  } catch (error) {
    console.error('[Logout] Error during logout:', error);

    const errorRedirectUrl = BASE_URL + '/?logout_error=1';
    console.log('[Logout] Error redirect to:', errorRedirectUrl);
    console.log('[Logout] Using status code: 303 (See Other - POST → GET)');

    return NextResponse.redirect(errorRedirectUrl, 303);
  }
}

export async function GET(request: NextRequest) {
  return POST(request);
}
