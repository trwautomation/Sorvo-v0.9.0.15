/**
 * Shopify Storefront API client
 *
 * This module uses tokenless Storefront API access by default.
 * All requests are server-only and never cached to ensure catalog is always fresh.
 */

import 'server-only';

const SHOPIFY_STORE_DOMAIN = process.env.SHOPIFY_STORE_DOMAIN;
const SHOPIFY_API_VERSION = process.env.SHOPIFY_API_VERSION;
const SHOPIFY_STOREFRONT_ACCESS_TOKEN = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;

if (!SHOPIFY_STORE_DOMAIN) {
  throw new Error('SHOPIFY_STORE_DOMAIN is required in environment variables');
}

if (!SHOPIFY_API_VERSION) {
  throw new Error('SHOPIFY_API_VERSION is required in environment variables');
}

const endpoint = `https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`;

export interface ShopifyFetchOptions {
  query: string;
  variables?: Record<string, unknown>;
}

export async function shopifyFetch<T = any>(
  options: ShopifyFetchOptions
): Promise<T> {
  const { query, variables } = options;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (SHOPIFY_STOREFRONT_ACCESS_TOKEN) {
    headers['Shopify-Storefront-Private-Token'] = SHOPIFY_STOREFRONT_ACCESS_TOKEN;
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({ query, variables }),
      cache: 'no-store',
    });

    if (!response.ok) {
      const bodyText = await response.text();
      throw new Error(
        `Shopify API error: ${response.status} ${response.statusText}\nBody: ${bodyText.slice(0, 500)}`
      );
    }

    const json = await response.json();

    if (json.errors) {
      throw new Error(
        `GraphQL errors: ${JSON.stringify(json.errors, null, 2)}`
      );
    }

    return json.data as T;
  } catch (error) {
    console.error('Shopify fetch error:', error);
    throw error;
  }
}
