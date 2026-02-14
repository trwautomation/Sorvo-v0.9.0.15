/**
 * Customer Account API OAuth 2.0 Login Handler
 *
 * Initiates the Shopify Customer Account API authentication flow using OAuth 2.0 with PKCE.
 *
 * Environment Variables Required:
 * - SHOPIFY_CUSTOMER_CLIENT_ID: Customer Account API application client ID
 * - SHOPIFY_CUSTOMER_AUTH_URL: Authorization endpoint (e.g., https://account.sorvo.store/authentication/login)
 * - SHOPIFY_CUSTOMER_SCOPES: Space-separated scopes (e.g., "openid email customer-account-api:full")
 * - SHOPIFY_CUSTOMER_REDIRECT_URL: OAuth callback URL (e.g., https://sorvo.store/api/auth/shopify/callback)
 *
 * Flow:
 * 1. Generate PKCE code_verifier and code_challenge
 * 2. Generate state token for CSRF protection
 * 3. Store verifier and state in secure cookies
 * 4. Redirect to Shopify authorization endpoint
 * 5. User completes OTP authentication on Shopify
 * 6. Shopify redirects back to callback with authorization code
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateCodeVerifier, generateCodeChallenge } from '@/lib/pkce';
import { cookies } from 'next/headers';
import { randomBytes } from 'crypto';

export const dynamic = 'force-dynamic';

const SHOPIFY_CUSTOMER_CLIENT_ID = process.env.SHOPIFY_CUSTOMER_CLIENT_ID!;
const SHOPIFY_CUSTOMER_AUTH_URL = process.env.SHOPIFY_CUSTOMER_AUTH_URL!;
const SHOPIFY_CUSTOMER_SCOPES = process.env.SHOPIFY_CUSTOMER_SCOPES!;
const SHOPIFY_CUSTOMER_REDIRECT_URL = process.env.SHOPIFY_CUSTOMER_REDIRECT_URL!;

export async function GET(request: NextRequest) {
  console.log('[OAuth Login] Starting authentication flow');
  console.log('[OAuth Login] Request origin:', request.nextUrl.origin);
  console.log('[OAuth Login] Request host:', request.nextUrl.host);
  console.log('[OAuth Login] Redirect URI:', SHOPIFY_CUSTOMER_REDIRECT_URL);

  const codeVerifier = generateCodeVerifier();
  const codeChallenge = generateCodeChallenge(codeVerifier);
  const state = randomBytes(32).toString('hex');

  const cookieStore = cookies();

  console.log('[OAuth Login] Setting PKCE cookies...');
  cookieStore.set('code_verifier', codeVerifier, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 10,
    path: '/',
  });

  cookieStore.set('oauth_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 10,
    path: '/',
  });

  const authUrl = new URL(SHOPIFY_CUSTOMER_AUTH_URL);
  authUrl.searchParams.set('client_id', SHOPIFY_CUSTOMER_CLIENT_ID);
  authUrl.searchParams.set('scope', SHOPIFY_CUSTOMER_SCOPES);
  authUrl.searchParams.set('redirect_uri', SHOPIFY_CUSTOMER_REDIRECT_URL);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set('code_challenge', codeChallenge);
  authUrl.searchParams.set('code_challenge_method', 'S256');

  console.log('[OAuth Login] Redirecting to Shopify authorization endpoint');
  console.log('[OAuth Login] Auth URL:', authUrl.toString().split('?')[0]);
  return NextResponse.redirect(authUrl.toString());
}
