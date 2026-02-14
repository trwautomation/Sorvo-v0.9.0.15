import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { customerApiFetch, CUSTOMER_QUERY, CUSTOMER_ORDERS_QUERY } from '@/lib/customerApi';

export const dynamic = 'force-dynamic';

interface CustomerData {
  customer: {
    id: string;
    firstName: string;
    lastName: string;
    emailAddress: {
      emailAddress: string;
    };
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

export async function GET(request: NextRequest) {
  const cookieStore = cookies();
  const accessToken = cookieStore.get('customer_access_token')?.value;

  if (!accessToken) {
    return NextResponse.json(
      { error: 'Not authenticated' },
      { status: 401 }
    );
  }

  try {
    const [customerData, ordersData] = await Promise.all([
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

    return NextResponse.json({
      customer: customerData.customer,
      orders: ordersData.customer.orders.edges.map(({ node }) => node),
    });
  } catch (error) {
    console.error('Error fetching customer data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch customer data' },
      { status: 500 }
    );
  }
}
