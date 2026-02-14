import 'server-only';
import { shopifyFetch } from './shopify';

export interface ShopPolicy {
  id: string;
  title: string;
  body: string;
  handle: string;
  url: string;
}

export interface ShopPolicies {
  privacyPolicy: ShopPolicy | null;
  refundPolicy: ShopPolicy | null;
  shippingPolicy: ShopPolicy | null;
  termsOfService: ShopPolicy | null;
}

const SHOP_POLICIES_QUERY = `
  query getShopPolicies {
    shop {
      privacyPolicy {
        id
        title
        body
        handle
        url
      }
      refundPolicy {
        id
        title
        body
        handle
        url
      }
      shippingPolicy {
        id
        title
        body
        handle
        url
      }
      termsOfService {
        id
        title
        body
        handle
        url
      }
    }
  }
`;

export async function getShopPolicies(): Promise<ShopPolicies> {
  try {
    const data = await shopifyFetch<{ shop: ShopPolicies }>({
      query: SHOP_POLICIES_QUERY,
    });

    return data.shop;
  } catch (error) {
    console.error('Error fetching shop policies:', error);
    return {
      privacyPolicy: null,
      refundPolicy: null,
      shippingPolicy: null,
      termsOfService: null,
    };
  }
}

export async function getPrivacyPolicy(): Promise<ShopPolicy | null> {
  const policies = await getShopPolicies();
  return policies.privacyPolicy;
}

export async function getRefundPolicy(): Promise<ShopPolicy | null> {
  const policies = await getShopPolicies();
  return policies.refundPolicy;
}

export async function getShippingPolicy(): Promise<ShopPolicy | null> {
  const policies = await getShopPolicies();
  return policies.shippingPolicy;
}

export async function getTermsOfService(): Promise<ShopPolicy | null> {
  const policies = await getShopPolicies();
  return policies.termsOfService;
}
