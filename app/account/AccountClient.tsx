'use client';

import { useState } from 'react';
import { AccountDisplay } from '@/components/AccountDisplay';
import { Customer, Order } from '@/lib/accountTypes';

interface AccountClientProps {
  customer: Customer;
  orders: Order[];
}

export function AccountClient({ customer: initialCustomer, orders }: AccountClientProps) {
  const [customer, setCustomer] = useState(initialCustomer);

  const handleCustomerUpdate = async (updatedData: Partial<Customer> & { currentCustomer?: Customer }) => {
    try {
      const payload: any = {};

      if (updatedData.firstName !== undefined) {
        payload.firstName = updatedData.firstName;
      }

      if (updatedData.lastName !== undefined) {
        payload.lastName = updatedData.lastName;
      }

      if (updatedData.defaultAddress) {
        payload.defaultAddress = {
          id: updatedData.defaultAddress.id,
          address1: updatedData.defaultAddress.address1,
          address2: updatedData.defaultAddress.address2 || '',
          city: updatedData.defaultAddress.city,
          province: updatedData.defaultAddress.province,
          country: updatedData.defaultAddress.country,
          zip: updatedData.defaultAddress.zip,
        };
      }

      if (updatedData.currentCustomer) {
        payload.currentCustomer = updatedData.currentCustomer;
      }

      const response = await fetch('/api/account/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.ok) {
        const errorMessage = result.userErrors?.[0]?.message || result.error || 'Failed to update customer details';
        throw new Error(errorMessage);
      }

      if (result.customer) {
        setCustomer(result.customer);
      }
    } catch (error) {
      console.error('Error updating customer:', error);
      throw error;
    }
  };

  return <AccountDisplay customer={customer} orders={orders} onCustomerUpdate={handleCustomerUpdate} />;
}
