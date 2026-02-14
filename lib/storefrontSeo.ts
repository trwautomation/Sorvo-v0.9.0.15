import 'server-only';
import { shopifyFetch } from './shopify';
import { normalizeMetafields, type Metafield } from './metafields';

/**
 * Storefront SEO Configuration
 *
 * This module fetches shop-level metafields used for structured data (JSON-LD).
 * All values come from Shopify metafields under the `storefront_seo` namespace.
 *
 * Required Shopify Metafields (configure in Shopify Admin > Settings > Custom data > Shop):
 *
 * Shipping Configuration:
 * - storefront_seo.default_shipping_region (e.g., "US", "DE")
 * - storefront_seo.default_shipping_price (e.g., "5.99")
 * - storefront_seo.default_shipping_currency (e.g., "USD", "EUR")
 * - storefront_seo.default_shipping_min_delivery_days (e.g., "3")
 * - storefront_seo.default_shipping_max_delivery_days (e.g., "7")
 *
 * Return Policy Configuration:
 * - storefront_seo.return_window_days (e.g., "30")
 * - storefront_seo.return_is_free (e.g., "true" or "false")
 * - storefront_seo.return_method (e.g., "by_mail", "in_store", "at_kiosk")
 */

export interface ShippingConfig {
  region?: string;
  price?: number;
  currency?: string;
  minDeliveryDays?: number;
  maxDeliveryDays?: number;
}

export interface ReturnPolicyConfig {
  windowDays?: number;
  isFree?: boolean;
  method?: 'by_mail' | 'in_store' | 'at_kiosk';
}

export interface StorefrontSeoConfig {
  shipping: ShippingConfig;
  returnPolicy: ReturnPolicyConfig;
}

const SHOP_METAFIELDS_QUERY = `
  query getShopMetafields {
    shop {
      metafields(identifiers: [
        { namespace: "storefront_seo", key: "default_shipping_region" },
        { namespace: "storefront_seo", key: "default_shipping_price" },
        { namespace: "storefront_seo", key: "default_shipping_currency" },
        { namespace: "storefront_seo", key: "default_shipping_min_delivery_days" },
        { namespace: "storefront_seo", key: "default_shipping_max_delivery_days" },
        { namespace: "storefront_seo", key: "return_window_days" },
        { namespace: "storefront_seo", key: "return_is_free" },
        { namespace: "storefront_seo", key: "return_method" }
      ]) {
        key
        value
        type
      }
    }
  }
`;

interface ShopMetafieldsResponse {
  shop: {
    metafields: (Metafield | null)[];
  };
}

function parseNumber(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const parsed = parseFloat(value);
  return isNaN(parsed) ? undefined : parsed;
}

function parseBoolean(value: string | undefined): boolean | undefined {
  if (!value) return undefined;
  return value.toLowerCase() === 'true';
}

function parseReturnMethod(value: string | undefined): 'by_mail' | 'in_store' | 'at_kiosk' | undefined {
  if (!value) return undefined;
  const normalized = value.toLowerCase().replace(/[\s-]/g, '_');
  if (normalized === 'by_mail' || normalized === 'in_store' || normalized === 'at_kiosk') {
    return normalized;
  }
  return undefined;
}

export async function getStorefrontSeoConfig(): Promise<StorefrontSeoConfig> {
  try {
    const data = await shopifyFetch<ShopMetafieldsResponse>({
      query: SHOP_METAFIELDS_QUERY,
    });

    const normalizedMetafields = normalizeMetafields(data.shop.metafields);

    if (normalizedMetafields.length === 0 && process.env.NODE_ENV !== 'production') {
      console.log('Storefront SEO metafields not configured, using defaults for structured data');
    }

    const metafieldsMap: Record<string, string> = {};
    for (const field of normalizedMetafields) {
      metafieldsMap[field.key] = field.value;
    }

    return {
      shipping: {
        region: metafieldsMap['default_shipping_region'] || undefined,
        price: parseNumber(metafieldsMap['default_shipping_price']),
        currency: metafieldsMap['default_shipping_currency'] || undefined,
        minDeliveryDays: parseNumber(metafieldsMap['default_shipping_min_delivery_days']),
        maxDeliveryDays: parseNumber(metafieldsMap['default_shipping_max_delivery_days']),
      },
      returnPolicy: {
        windowDays: parseNumber(metafieldsMap['return_window_days']),
        isFree: parseBoolean(metafieldsMap['return_is_free']),
        method: parseReturnMethod(metafieldsMap['return_method']),
      },
    };
  } catch (error) {
    console.error('Error fetching storefront SEO config:', error);
    return {
      shipping: {},
      returnPolicy: {},
    };
  }
}
