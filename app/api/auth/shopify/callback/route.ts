/**
 * Customer Account API OAuth 2.0 Callback Handler
 *
 * Completes the Shopify Customer Account API authentication flow.
 *
 * Environment Variables Required:
 * - SHOPIFY_CUSTOMER_CLIENT_ID: Customer Account API application client ID
 * - SHOPIFY_CUSTOMER_TOKEN_URL: Token endpoint for exchanging authorization code
 * - SHOPIFY_CUSTOMER_REDIRECT_URL: OAuth callback URL (must match login request)
 *
 * Flow:
 * 1. Receive authorization code and state from query parameters
 * 2. Validate state against stored cookie to prevent CSRF
 * 3. Exchange authorization code for access token using PKCE
 * 4. Store access token, refresh token, and ID token in secure cookies
 * 5. Redirect to account page
 */

import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

const SHOPIFY_CUSTOMER_CLIENT_ID = process.env.SHOPIFY_CUSTOMER_CLIENT_ID!;
const SHOPIFY_CUSTOMER_TOKEN_URL = process.env.SHOPIFY_CUSTOMER_TOKEN_URL!;
const SHOPIFY_CUSTOMER_REDIRECT_URL = process.env.SHOPIFY_CUSTOMER_REDIRECT_URL!;
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://sorvo.store';

export async function GET(request: NextRequest) {
  console.log('[OAuth Callback] Request origin:', request.nextUrl.origin);
  console.log('[OAuth Callback] Request host:', request.nextUrl.host);
  console.log('[OAuth Callback] BASE_URL:', BASE_URL);
  console.log('[OAuth Callback] ENV redirect URL:', SHOPIFY_CUSTOMER_REDIRECT_URL);

  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get('code');
  const receivedState = searchParams.get('state');

  console.log('[OAuth Callback] Code present:', !!code);
  console.log('[OAuth Callback] State present:', !!receivedState);

  if (!code) {
    console.error('[OAuth Callback] ERROR: Missing authorization code');
    return NextResponse.redirect(`${BASE_URL}/`);
  }

  const cookieStore = cookies();
  const codeVerifier = cookieStore.get('code_verifier')?.value;
  const storedState = cookieStore.get('oauth_state')?.value;

  console.log('[OAuth Callback] Code verifier present:', !!codeVerifier);
  console.log('[OAuth Callback] Stored state present:', !!storedState);

  if (!codeVerifier) {
    console.error('[OAuth Callback] ERROR: Missing code verifier');
    return NextResponse.redirect(`${BASE_URL}/`);
  }

  if (!receivedState || !storedState || receivedState !== storedState) {
    console.error('[OAuth Callback] ERROR: State validation failed');
    console.error('[OAuth Callback] Received state matches stored:', receivedState === storedState);
    cookieStore.delete('code_verifier');
    cookieStore.delete('oauth_state');
    return NextResponse.redirect(`${BASE_URL}/`);
  }

  console.log('[OAuth Callback] Validation passed, exchanging code for token...');

  try {
    const tokenResponse = await fetch(SHOPIFY_CUSTOMER_TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: SHOPIFY_CUSTOMER_CLIENT_ID,
        redirect_uri: SHOPIFY_CUSTOMER_REDIRECT_URL,
        code,
        code_verifier: codeVerifier,
      }),
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error('[OAuth Callback] ERROR: Token exchange failed:', errorText);
      return NextResponse.redirect(`${BASE_URL}/`);
    }

    const tokens = await tokenResponse.json();
    console.log('[OAuth Callback] Token exchange successful');

    cookieStore.delete('code_verifier');
    cookieStore.delete('oauth_state');

    console.log('[OAuth Callback] Setting access token cookie...');
    cookieStore.set('customer_access_token', tokens.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: tokens.expires_in || 60 * 60 * 24 * 30,
      path: '/',
    });

    if (tokens.refresh_token) {
      cookieStore.set('customer_refresh_token', tokens.refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 90,
        path: '/',
      });
    }

    if (tokens.id_token) {
      cookieStore.set('customer_id_token', tokens.id_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: tokens.expires_in || 60 * 60 * 24 * 30,
        path: '/',
      });
    }

    console.log('[OAuth Callback] Redirecting to account page:', `${BASE_URL}/account`);
    return NextResponse.redirect(`${BASE_URL}/account`);
  } catch (error) {
    console.error('[OAuth Callback] ERROR: Unexpected error:', error);
    return NextResponse.redirect(`${BASE_URL}/`);
  }
}
