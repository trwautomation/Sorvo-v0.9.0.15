import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Metadata } from 'next';
import { AccountClient } from './AccountClient';
import { customerApiFetch, CUSTOMER_QUERY, CUSTOMER_ORDERS_QUERY } from '@/lib/customerApi';

export const dynamic = 'force-dynamic';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://sorvo.store';

export const metadata: Metadata = {
  title: 'My Account',
  description: 'View and manage your account details and orders.',
  alternates: {
    canonical: `${SITE_URL}/account`,
  },
  robots: {
    index: false,
    follow: false,
  },
};

interface AccountPageProps {
  searchParams: {
    code?: string;
    state?: string;
  };
}

interface CustomerData {
  customer: {
    id: string;
    firstName: string;
    lastName: string;
    emailAddress: {
      emailAddress: string;
    };
    phoneNumber?: {
      phoneNumber: string;
    } | null;
    defaultAddress?: {
      id: string;
      address1: string;
      address2?: string;
      city: string;
      province: string;
      country: string;
      zip: string;
    } | null;
  };
}

interface OrdersData {
  customer: {
    orders: {
      edges: Array<{
        node: {
          id: string;
          number: number;
          totalPrice: {
            amount: string;
            currencyCode: string;
          };
          processedAt: string;
          fulfillments: {
            edges: Array<{
              node: {
                status: string;
              };
            }>;
          };
          lineItems: {
            edges: Array<{
              node: {
                title: string;
                quantity: number;
              };
            }>;
          };
        };
      }>;
    };
  };
}

export default async function AccountPage({ searchParams }: AccountPageProps) {
  const cookieStore = cookies();
  const accessToken = cookieStore.get('customer_access_token')?.value;

  /**
   * Handle OAuth callback parameters when Shopify redirects to /account
   * instead of the dedicated /api/auth/shopify/callback route.
   *
   * Sometimes Shopify's Customer Account API redirects users to /account?code=...&state=...
   * instead of the configured callback URL. To prevent a redirect loop where:
   * 1. /account has no token
   * 2. /account redirects to login
   * 3. Login completes but lands back at /account with code/state
   * 4. Loop repeats causing ERR_TOO_MANY_REDIRECTS
   *
   * We detect the OAuth parameters and forward them to the actual callback route
   * exactly once to complete the token exchange.
   */
  const code = typeof searchParams?.code === 'string' && searchParams.code.startsWith('shcac_')
    ? searchParams.code
    : null;
  const state = typeof searchParams?.state === 'string' && searchParams.state
    ? searchParams.state
    : null;

  if (!accessToken && code && state) {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://sorvo.store';
    const callbackUrl = `${baseUrl}/api/auth/shopify/callback?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`;
    redirect(callbackUrl);
  }

  if (!accessToken) {
    redirect('/api/auth/shopify/login');
  }

  try {
    const [customerDataRaw, ordersDataRaw] = await Promise.all([
      customerApiFetch<CustomerData>({
        query: CUSTOMER_QUERY,
        accessToken,
      }),
      customerApiFetch<OrdersData>({
        query: CUSTOMER_ORDERS_QUERY,
        variables: { first: 10 },
        accessToken,
      }),
    ]);

    // Defensive checks – never assume shapes blindly
    const customer = customerDataRaw?.customer;
    if (!customer) {
      throw new Error('Missing customer data in Customer Account API response');
    }

    const orderEdges = ordersDataRaw?.customer?.orders?.edges ?? [];
    const orders = orderEdges
      .filter((edge) => edge && edge.node)
      .map(({ node }) => node);

    // If everything is fine, render the client component
    return <AccountClient customer={customer} orders={orders} />;
  } catch (error) {
    /**
     * API Error Handling - Prevents OAuth Redirect Loop
     *
     * We deliberately do NOT delete auth cookies or redirect to login on API errors.
     *
     * Previous behavior caused an infinite loop:
     * 1. API fails → delete cookies → redirect to login
     * 2. User already authenticated on Shopify → immediate OAuth code
     * 3. Callback sets cookies → redirect to /account
     * 4. API fails again → repeat loop
     *
     * Instead, we surface the error in-place and preserve the authentication state.
     * This allows the user to retry manually without losing their session.
     */
    console.error('Error loading account page data:', error);

    return (
      <div className="max-w-2xl mx-auto py-16 px-4">
        <h1 className="text-2xl font-semibold mb-4">Account</h1>
        <p className="text-sm text-gray-600">
          We&apos;re having trouble loading your account details right now.
          Please refresh the page in a moment. If the problem persists, contact support.
        </p>
      </div>
    );
  }
}
