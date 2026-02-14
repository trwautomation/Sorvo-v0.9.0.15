import 'server-only';

const SHOPIFY_CUSTOMER_GRAPHQL_URL = process.env.SHOPIFY_CUSTOMER_GRAPHQL_URL!;

export interface CustomerApiFetchOptions {
  query: string;
  variables?: Record<string, unknown>;
  accessToken: string;
}

export async function customerApiFetch<T = any>(
  options: CustomerApiFetchOptions
): Promise<T> {
  const { query, variables, accessToken } = options;

  const tokenPreview = accessToken ? `${accessToken.slice(0, 8)}...${accessToken.slice(-4)}` : 'none';
  console.log(`[Customer API] Calling ${SHOPIFY_CUSTOMER_GRAPHQL_URL} with token: ${tokenPreview}`);
  console.log('[Customer API] GraphQL Variables:', JSON.stringify(variables, null, 2));

  try {
    const response = await fetch(SHOPIFY_CUSTOMER_GRAPHQL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': accessToken,
        'Origin': process.env.NEXT_PUBLIC_BASE_URL || 'https://sorvo.store',
        'User-Agent': 'sorvo-headless-storefront/1.0',
      },
      body: JSON.stringify({ query, variables }),
      cache: 'no-store',
    });

    if (!response.ok) {
      const bodyText = await response.text();
      console.error(`[Customer API] HTTP ${response.status} ${response.statusText}`);
      console.error(`[Customer API] Response body:`, bodyText.slice(0, 500));
      throw new Error(
        `Customer API HTTP error: ${response.status} ${response.statusText}\nBody: ${bodyText.slice(0, 500)}`
      );
    }

    const json = await response.json();
    console.log('[Customer API] Full GraphQL Response:', JSON.stringify(json, null, 2));

    if (json.errors) {
      console.error(`[Customer API] GraphQL errors:`, json.errors);
      throw new Error(
        `Customer API GraphQL errors: ${JSON.stringify(json.errors, null, 2)}`
      );
    }

    console.log(`[Customer API] Request successful`);
    return json.data as T;
  } catch (error) {
    console.error('[Customer API] Fetch error:', error);
    throw error;
  }
}

export const CUSTOMER_QUERY = `
  query getCustomer {
    customer {
      id
      firstName
      lastName
      emailAddress {
        emailAddress
      }
      phoneNumber {
        phoneNumber
      }
      defaultAddress {
        id
        address1
        address2
        city
        province
        country
        zip
      }
    }
  }
`;

export const CUSTOMER_UPDATE_MUTATION = `
  mutation customerUpdate($input: CustomerUpdateInput!) {
    customerUpdate(input: $input) {
      userErrors {
        field
        message
      }
      customer {
        id
        firstName
        lastName
        defaultAddress {
          id
          address1
          address2
          city
          province
          country
          zip
        }
      }
    }
  }
`;

export const CUSTOMER_ADDRESS_UPDATE_MUTATION = `
  mutation customerAddressUpdate(
    $addressId: ID!,
    $address: CustomerAddressInput!,
    $defaultAddress: Boolean
  ) {
    customerAddressUpdate(
      addressId: $addressId,
      address: $address,
      defaultAddress: $defaultAddress
    ) {
      userErrors {
        field
        message
      }
      customerAddress {
        id
        address1
        address2
        city
        zoneCode
        territoryCode
        zip
      }
    }
  }
`;

export const CUSTOMER_ADDRESS_CREATE_MUTATION = `
  mutation customerAddressCreate(
    $address: CustomerAddressInput!,
    $defaultAddress: Boolean
  ) {
    customerAddressCreate(
      address: $address,
      defaultAddress: $defaultAddress
    ) {
      userErrors {
        field
        message
      }
      customerAddress {
        id
        address1
        address2
        city
        zoneCode
        territoryCode
        zip
      }
    }
  }
`;

export const CUSTOMER_ADDRESS_DELETE_MUTATION = `
  mutation customerAddressDelete($addressId: ID!) {
    customerAddressDelete(addressId: $addressId) {
      userErrors {
        field
        message
      }
      deletedAddressId
    }
  }
`;

export const CUSTOMER_ORDERS_QUERY = `
  query getCustomerOrders($first: Int!) {
    customer {
      orders(first: $first) {
        edges {
          node {
            id
            number
            totalPrice {
              amount
              currencyCode
            }
            processedAt
            fulfillments(first: 1) {
              edges {
                node {
                  status
                }
              }
            }
            lineItems(first: 3) {
              edges {
                node {
                  title
                  quantity
                }
              }
            }
          }
        }
      }
    }
  }
`;

interface Address {
  id?: string;
  address1?: string;
  address2?: string;
  city?: string;
  province?: string;
  country?: string;
  zip?: string;
}

export function isValidAddress(address: Address | null | undefined): boolean {
  if (!address) return false;

  const hasAddress1 = address.address1 && address.address1.trim().length > 0;
  const hasCity = address.city && address.city.trim().length > 0;
  const hasCountry = address.country && address.country.trim().length > 0;
  const hasZip = address.zip && address.zip.trim().length > 0;

  return !!(hasAddress1 && hasCity && hasCountry && hasZip);
}

export function hasNameChanged(
  current: { firstName?: string; lastName?: string } | null,
  submitted: { firstName?: string; lastName?: string } | null
): boolean {
  const currentFirst = current?.firstName || '';
  const currentLast = current?.lastName || '';
  const submittedFirst = submitted?.firstName || '';
  const submittedLast = submitted?.lastName || '';

  return currentFirst !== submittedFirst || currentLast !== submittedLast;
}

export function hasAddressChanged(
  current: Address | null | undefined,
  submitted: Address | null | undefined
): boolean {
  if (!current && !submitted) return false;
  if (!current && submitted) return true;
  if (current && !submitted) return true;

  const normalize = (str: string | undefined) => (str || '').trim();

  return (
    normalize(current!.address1) !== normalize(submitted!.address1) ||
    normalize(current!.address2) !== normalize(submitted!.address2) ||
    normalize(current!.city) !== normalize(submitted!.city) ||
    normalize(current!.province) !== normalize(submitted!.province) ||
    normalize(current!.country) !== normalize(submitted!.country) ||
    normalize(current!.zip) !== normalize(submitted!.zip)
  );
}

export function shouldDeleteAddress(
  current: Address | null | undefined,
  submitted: Address | null | undefined
): boolean {
  return !!current && !!current.id && !isValidAddress(submitted);
}
