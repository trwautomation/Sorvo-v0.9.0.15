export interface Customer {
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
}

export interface Order {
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
}
