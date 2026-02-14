import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const pathname = request.nextUrl.pathname;
  const searchParams = request.nextUrl.searchParams;

  /**
   * Shopify Customer Account API OAuth Callback Normalization
   *
   * Problem: Shopify sometimes redirects to / or /account with code and state parameters
   * instead of the configured callback URL (/api/auth/shopify/callback).
   *
   * Solution: Detect OAuth parameters on any route and forward them to the dedicated
   * callback route exactly once. This prevents redirect loops and centralizes OAuth
   * callback handling.
   *
   * Safety: Only redirects when:
   * - code starts with 'shcac_' (Shopify Customer Account API format)
   * - state parameter is present
   * - Not already at the callback route (prevents infinite loops)
   * - No customer_access_token cookie exists (user not logged in)
   */
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const hasAccessToken = request.cookies.get('customer_access_token');

  if (
    code &&
    code.startsWith('shcac_') &&
    state &&
    pathname !== '/api/auth/shopify/callback' &&
    !hasAccessToken
  ) {
    const callbackUrl = new URL('/api/auth/shopify/callback', request.nextUrl.origin);
    callbackUrl.searchParams.set('code', code);
    callbackUrl.searchParams.set('state', state);

    console.log('[Middleware] OAuth callback detected on:', pathname);
    console.log('[Middleware] Redirecting to:', callbackUrl.pathname);

    return NextResponse.redirect(callbackUrl);
  }

  /**
   * Account URL Cleanup After Login
   *
   * Problem: After successful OAuth login, the user is redirected to /account
   * with code and state query parameters still in the URL. At this point, the
   * customer_access_token cookie is already set.
   *
   * Solution: Clean up the URL by redirecting to /account without query params.
   * This happens AFTER the callback has been processed and token is stored.
   *
   * Safety: Only redirects when:
   * - pathname is /account
   * - code and state parameters are present
   * - customer_access_token cookie exists (user is logged in)
   * - Redirect target has no query params (prevents loops)
   */
  if (
    pathname === '/account' &&
    code &&
    state &&
    hasAccessToken
  ) {
    const cleanUrl = new URL(pathname, request.nextUrl.origin);

    console.log('[Middleware] Cleaning /account URL after successful login');
    console.log('[Middleware] Redirecting from:', request.nextUrl.href);
    console.log('[Middleware] Redirecting to:', cleanUrl.href);

    return NextResponse.redirect(cleanUrl, 302);
  }

  // Existing /producten normalization logic
  if (url.pathname === '/producten') {
    const pageParam = url.searchParams.get('page');
    const collectionParam = url.searchParams.get('collection');

    if (collectionParam === 'all-products') {
      url.searchParams.delete('collection');
      return NextResponse.redirect(url, 301);
    }

    if (pageParam === '1') {
      url.searchParams.delete('page');
      return NextResponse.redirect(url, 301);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/:path*',
};
