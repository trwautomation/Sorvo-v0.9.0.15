import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  customerApiFetch,
  CUSTOMER_UPDATE_MUTATION,
  CUSTOMER_ADDRESS_UPDATE_MUTATION,
  CUSTOMER_ADDRESS_CREATE_MUTATION,
  CUSTOMER_QUERY,
  isValidAddress,
} from '@/lib/customerApi';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const accessToken = cookies().get('customer_access_token')?.value;

    if (!accessToken) {
      return NextResponse.json(
        { ok: false, error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { firstName, lastName, defaultAddress, deleteAddress, currentCustomer } = body;

    console.log('\n========== [Customer API] UPDATE REQUEST ==========');
    console.log('[Customer API] Raw request body:', JSON.stringify(body, null, 2));
    console.log('[Customer API] Update request analysis:', {
      hasName: firstName !== undefined || lastName !== undefined,
      nameValues: { firstName, lastName },
      hasAddress: !!defaultAddress,
      addressValues: defaultAddress,
      deleteAddress: !!deleteAddress,
      currentCustomerHasAddress: !!currentCustomer?.defaultAddress,
      currentCustomerAddressId: currentCustomer?.defaultAddress?.id
    });
    console.log('===================================================\n');

    // Reject deleteAddress requests - Shopify does not allow deleting the default address
    if (deleteAddress) {
      console.log('[Customer API] Rejecting deleteAddress request - not supported by Shopify Customer Account API');
      return NextResponse.json(
        { ok: false, error: 'Deleting the default address is not supported. Please update the address instead.' },
        { status: 400 }
      );
    }

    const mutations: Promise<any>[] = [];
    let nameUpdateSuccess = false;
    let addressUpdateSuccess = false;
    const errors: string[] = [];

    const shouldUpdateName = firstName !== undefined || lastName !== undefined;
    const shouldUpdateAddress = defaultAddress && isValidAddress(defaultAddress);

    if (shouldUpdateName) {
      const namePromise = (async () => {
        try {
          const customerInput: any = {};
          // Send empty strings directly to Shopify - do NOT convert to null
          // Shopify treats null as "no change", but might accept empty strings to clear
          if (firstName !== undefined) {
            customerInput.firstName = firstName;
          }
          if (lastName !== undefined) {
            customerInput.lastName = lastName;
          }

          console.log('\n---------- [Customer API][customerUpdate][name-clear-test] ----------');
          console.log('[Customer API][customerUpdate][name-clear-test] Mutation input:', JSON.stringify(customerInput, null, 2));
          console.log('[Customer API][customerUpdate][name-clear-test] Input analysis:', {
            firstNameOriginal: firstName,
            lastNameOriginal: lastName,
            firstNameType: typeof firstName,
            lastNameType: typeof lastName,
            sendingEmptyFirstName: firstName === '',
            sendingEmptyLastName: lastName === '',
            firstNameLength: firstName?.length || 0,
            lastNameLength: lastName?.length || 0
          });

          const data = await customerApiFetch<{
            customerUpdate: {
              customer: any;
              userErrors: Array<{ field: string[]; message: string }>;
            };
          }>({
            query: CUSTOMER_UPDATE_MUTATION,
            variables: { input: customerInput },
            accessToken,
          });

          console.log('[Customer API][customerUpdate][name-clear-test] FULL Shopify Response:', JSON.stringify(data, null, 2));
          console.log('[Customer API][customerUpdate][name-clear-test] Response analysis:', {
            hasErrors: data.customerUpdate.userErrors?.length > 0,
            userErrorsCount: data.customerUpdate.userErrors?.length || 0,
            userErrors: data.customerUpdate.userErrors,
            resultFirstName: data.customerUpdate.customer?.firstName,
            resultLastName: data.customerUpdate.customer?.lastName,
            firstNameCleared: !data.customerUpdate.customer?.firstName || data.customerUpdate.customer?.firstName === '',
            lastNameCleared: !data.customerUpdate.customer?.lastName || data.customerUpdate.customer?.lastName === '',
            namesWereEmptyStringsInResponse: data.customerUpdate.customer?.firstName === '' && data.customerUpdate.customer?.lastName === ''
          });

          if (data.customerUpdate.userErrors?.length > 0) {
            console.error('[Customer API][customerUpdate][name-clear-test] SHOPIFY USER ERRORS:', JSON.stringify(data.customerUpdate.userErrors, null, 2));
            errors.push(...data.customerUpdate.userErrors.map(e => e.message));
          } else {
            nameUpdateSuccess = true;
            console.log('[Customer API][customerUpdate][name-clear-test] Success, mutation completed');
          }
          console.log('------------------------------------------------------------------------\n');
        } catch (error) {
          console.error('[Customer API][customerUpdate] EXCEPTION:', error);
          errors.push(error instanceof Error ? error.message : 'Failed to update name');
        }
      })();

      mutations.push(namePromise);
    }

    if (shouldUpdateAddress) {
      const addressPromise = (async () => {
        try {
          const addressInput: any = {
            address1: defaultAddress.address1 || '',
            address2: defaultAddress.address2 || '',
            city: defaultAddress.city || '',
            zip: defaultAddress.zip || '',
          };

          // Hardcoded to Netherlands (NL)
          addressInput.territoryCode = 'NL';

          if (defaultAddress.province) {
            addressInput.zoneCode = defaultAddress.province;
          }

          console.log('[Customer API][customerAddress] Address input:', JSON.stringify(addressInput, null, 2));

          const isUpdate = defaultAddress.id && defaultAddress.id !== '';

          if (isUpdate) {
            console.log('[Customer API][customerAddress] Updating existing address');

            const data = await customerApiFetch<{
              customerAddressUpdate: {
                customerAddress: any;
                userErrors: Array<{ field: string[]; message: string }>;
              };
            }>({
              query: CUSTOMER_ADDRESS_UPDATE_MUTATION,
              variables: {
                addressId: defaultAddress.id,
                address: addressInput,
                defaultAddress: true,
              },
              accessToken,
            });

            if (data.customerAddressUpdate.userErrors?.length > 0) {
              console.error('[Customer API][customerAddressUpdate] User errors:', data.customerAddressUpdate.userErrors);
              errors.push(...data.customerAddressUpdate.userErrors.map(e => e.message));
            } else {
              addressUpdateSuccess = true;
              console.log('[Customer API][customerAddressUpdate] Success, updated address');
            }
          } else {
            console.log('[Customer API][customerAddress] Creating new address');

            const data = await customerApiFetch<{
              customerAddressCreate: {
                customerAddress: any;
                userErrors: Array<{ field: string[]; message: string }>;
              };
            }>({
              query: CUSTOMER_ADDRESS_CREATE_MUTATION,
              variables: {
                address: addressInput,
                defaultAddress: true,
              },
              accessToken,
            });

            if (data.customerAddressCreate.userErrors?.length > 0) {
              console.error('[Customer API][customerAddressCreate] User errors:', data.customerAddressCreate.userErrors);
              errors.push(...data.customerAddressCreate.userErrors.map(e => e.message));
            } else {
              addressUpdateSuccess = true;
              console.log('[Customer API][customerAddressCreate] Success, created address');
            }
          }
        } catch (error) {
          console.error('[Customer API][customerAddress] Error:', error);
          errors.push(error instanceof Error ? error.message : 'Failed to update address');
        }
      })();

      mutations.push(addressPromise);
    }

    if (mutations.length === 0) {
      console.log('[Customer API] No changes detected, returning current customer data');
      const customerData = await customerApiFetch<{ customer: any }>({
        query: CUSTOMER_QUERY,
        accessToken,
      });

      return NextResponse.json({
        ok: true,
        customer: customerData.customer,
        nameUpdated: false,
        addressUpdated: false,
        message: 'No changes detected'
      });
    }

    await Promise.all(mutations);

    if (errors.length > 0) {
      console.error('[Customer API] Update failed with errors:', errors);
      return NextResponse.json(
        { ok: false, error: errors.join('; '), userErrors: errors.map(msg => ({ message: msg })) },
        { status: 400 }
      );
    }

    console.log('[Customer API] All mutations completed successfully, fetching fresh customer data');
    const customerData = await customerApiFetch<{ customer: any }>({
      query: CUSTOMER_QUERY,
      accessToken,
    });

    console.log('[Customer API][name-clear-test] Fresh customer data after mutations:', {
      firstName: customerData.customer.firstName,
      lastName: customerData.customer.lastName,
      firstNameIsEmpty: !customerData.customer.firstName || customerData.customer.firstName === '',
      lastNameIsEmpty: !customerData.customer.lastName || customerData.customer.lastName === '',
      hasAddress: !!customerData.customer.defaultAddress
    });

    return NextResponse.json({
      ok: true,
      customer: customerData.customer,
      nameUpdated: nameUpdateSuccess,
      addressUpdated: addressUpdateSuccess,
    });
  } catch (error) {
    console.error('[Customer API] Unexpected error:', error);
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Something went wrong while updating your profile.'
      },
      { status: 500 }
    );
  }
}
