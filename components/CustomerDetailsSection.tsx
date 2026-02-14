'use client';

import { useState, useEffect } from 'react';
import { Customer } from '@/lib/accountTypes';

interface CustomerDetailsSectionProps {
  customer: Customer;
  onUpdate?: (updatedData: Partial<Customer>) => Promise<void>;
}

export function CustomerDetailsSection({ customer, onUpdate }: CustomerDetailsSectionProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [addressFieldErrors, setAddressFieldErrors] = useState<{
    address1: boolean;
    city: boolean;
    zip: boolean;
  }>({ address1: false, city: false, zip: false });

  const [formData, setFormData] = useState({
    firstName: customer.firstName,
    lastName: customer.lastName,
    email: customer.emailAddress.emailAddress,
    address1: customer.defaultAddress?.address1 || '',
    address2: customer.defaultAddress?.address2 || '',
    zip: customer.defaultAddress?.zip || '',
    city: customer.defaultAddress?.city || '',
  });

  const [originalData, setOriginalData] = useState({
    firstName: customer.firstName,
    lastName: customer.lastName,
    address1: customer.defaultAddress?.address1 || '',
    address2: customer.defaultAddress?.address2 || '',
    zip: customer.defaultAddress?.zip || '',
    city: customer.defaultAddress?.city || '',
  });

  useEffect(() => {
    setFormData({
      firstName: customer.firstName,
      lastName: customer.lastName,
      email: customer.emailAddress.emailAddress,
      address1: customer.defaultAddress?.address1 || '',
      address2: customer.defaultAddress?.address2 || '',
      zip: customer.defaultAddress?.zip || '',
      city: customer.defaultAddress?.city || '',
    });

    setOriginalData({
      firstName: customer.firstName,
      lastName: customer.lastName,
      address1: customer.defaultAddress?.address1 || '',
      address2: customer.defaultAddress?.address2 || '',
      zip: customer.defaultAddress?.zip || '',
      city: customer.defaultAddress?.city || '',
    });

    setAddressFieldErrors({ address1: false, city: false, zip: false });
  }, [customer]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (onUpdate) {
        const nameChanged =
          formData.firstName !== originalData.firstName ||
          formData.lastName !== originalData.lastName;

        const addressFieldsChanged =
          formData.address1 !== originalData.address1 ||
          formData.address2 !== originalData.address2 ||
          formData.zip !== originalData.zip ||
          formData.city !== originalData.city;

        const hasValidAddress =
          formData.address1.trim().length > 0 &&
          formData.city.trim().length > 0 &&
          formData.zip.trim().length > 0;

        const isAddressEmpty =
          formData.address1.trim().length === 0 &&
          formData.city.trim().length === 0 &&
          formData.zip.trim().length === 0;

        const hasExistingAddress = !!customer.defaultAddress;
        const isAddressBeingCleared = hasExistingAddress && isAddressEmpty;

        // Check for partial address (some fields empty, some filled) when there's an existing address
        const hasPartialAddress = hasExistingAddress &&
          !isAddressEmpty &&
          !hasValidAddress;

        // Block attempt to clear or partially clear existing address - Shopify doesn't allow deleting default address
        if (isAddressBeingCleared) {
          setAddressFieldErrors({
            address1: true,
            city: true,
            zip: true
          });
          setIsSaving(false);
          return;
        }

        if (hasPartialAddress) {
          setAddressFieldErrors({
            address1: formData.address1.trim().length === 0,
            city: formData.city.trim().length === 0,
            zip: formData.zip.trim().length === 0
          });
          setIsSaving(false);
          return;
        }

        const updatePayload: Partial<Customer> = {};

        if (nameChanged) {
          updatePayload.firstName = formData.firstName;
          updatePayload.lastName = formData.lastName;
        }

        if (addressFieldsChanged && hasValidAddress) {
          updatePayload.defaultAddress = {
            id: customer.defaultAddress?.id || '',
            address1: formData.address1,
            address2: formData.address2,
            city: formData.city,
            province: customer.defaultAddress?.province || '',
            country: 'Nederland',
            zip: formData.zip,
          };
        }

        if (Object.keys(updatePayload).length > 0) {
          (updatePayload as any).currentCustomer = customer;
          await onUpdate(updatePayload);
        }
      }
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update customer details:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to save changes. Please try again.';
      alert(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      firstName: originalData.firstName,
      lastName: originalData.lastName,
      email: customer.emailAddress.emailAddress,
      address1: originalData.address1,
      address2: originalData.address2,
      zip: originalData.zip,
      city: originalData.city,
    });
    setAddressFieldErrors({ address1: false, city: false, zip: false });
    setIsEditing(false);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-sand overflow-hidden mb-8">
      <div className="px-8 py-6 border-b border-sand flex items-center justify-between">
        <h2 className="text-2xl font-bold text-graphite">Jouw gegevens</h2>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="text-sm font-medium text-charcoal hover:text-graphite transition-colors"
          >
            Bewerken
          </button>
        )}
      </div>

      <div className="px-8 py-6">
        {isEditing ? (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-graphite mb-2">
                E-mail
              </label>
              <div className="w-full px-4 py-2 border border-sand rounded-lg bg-sand/30 text-graphite">
                {formData.email}
              </div>
              <p className="text-xs text-graphite/60 mt-1">
                E-mail kan momenteel niet worden gewijzigd
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-graphite mb-2">
                  Voornaam
                </label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  className="w-full px-4 py-2 border border-sand rounded-lg focus:outline-none focus:ring-2 focus:ring-charcoal/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-graphite mb-2">
                  Achternaam
                </label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className="w-full px-4 py-2 border border-sand rounded-lg focus:outline-none focus:ring-2 focus:ring-charcoal/20"
                />
              </div>
            </div>

            <div className="border-t border-sand pt-6">
              <h3 className="text-lg font-semibold text-graphite mb-4">Standaard adres</h3>
              <p className="text-sm text-graphite/60 mb-4">Werk hieronder je standaard verzendadres bij.</p>

              {(addressFieldErrors.address1 || addressFieldErrors.city || addressFieldErrors.zip) && (
                <p className="text-sm text-red-500 mb-4">
                  Alle adresvelden zijn verplicht. Vul de gemarkeerde velden in.
                </p>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-graphite mb-2">
                    Land
                  </label>
                  <div className="w-full px-4 py-2 border border-sand rounded-lg bg-sand/30 text-graphite">
                    Nederland
                  </div>
                  <p className="text-xs text-graphite/60 mt-1">
                    Deze winkel levert alleen binnen Nederland
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-graphite mb-2">
                    Adres
                  </label>
                  <input
                    type="text"
                    value={formData.address1}
                    onChange={(e) => {
                      setFormData({ ...formData, address1: e.target.value });
                      setAddressFieldErrors({ ...addressFieldErrors, address1: false });
                    }}
                    className={`w-full px-4 py-2 border ${addressFieldErrors.address1 ? 'border-red-500' : 'border-sand'} rounded-lg focus:outline-none focus:ring-2 focus:ring-charcoal/20`}
                    placeholder="Vul je adres in"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-graphite mb-2">
                    Appartement, suite, etc. (optioneel)
                  </label>
                  <input
                    type="text"
                    value={formData.address2}
                    onChange={(e) => setFormData({ ...formData, address2: e.target.value })}
                    className="w-full px-4 py-2 border border-sand rounded-lg focus:outline-none focus:ring-2 focus:ring-charcoal/20"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-graphite mb-2">
                      Postcode
                    </label>
                    <input
                      type="text"
                      value={formData.zip}
                      onChange={(e) => {
                        setFormData({ ...formData, zip: e.target.value });
                        setAddressFieldErrors({ ...addressFieldErrors, zip: false });
                      }}
                      className={`w-full px-4 py-2 border ${addressFieldErrors.zip ? 'border-red-500' : 'border-sand'} rounded-lg focus:outline-none focus:ring-2 focus:ring-charcoal/20`}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-graphite mb-2">
                      Plaats
                    </label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => {
                        setFormData({ ...formData, city: e.target.value });
                        setAddressFieldErrors({ ...addressFieldErrors, city: false });
                      }}
                      className={`w-full px-4 py-2 border ${addressFieldErrors.city ? 'border-red-500' : 'border-sand'} rounded-lg focus:outline-none focus:ring-2 focus:ring-charcoal/20`}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="px-6 py-3 bg-charcoal text-linen font-medium rounded-lg hover:bg-graphite transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? 'Opslaan...' : 'Wijzigingen opslaan'}
              </button>
              <button
                onClick={handleCancel}
                disabled={isSaving}
                className="px-6 py-3 bg-linen text-graphite font-medium rounded-lg hover:bg-sand transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Annuleren
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <p className="text-sm text-graphite/60 mb-1">E-mail</p>
              <p className="text-graphite font-medium">
                {customer.emailAddress.emailAddress}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-graphite/60 mb-1">Voornaam</p>
                <p className="text-graphite font-medium">{customer.firstName}</p>
              </div>
              <div>
                <p className="text-sm text-graphite/60 mb-1">Achternaam</p>
                <p className="text-graphite font-medium">{customer.lastName}</p>
              </div>
            </div>

            {customer.defaultAddress && (
              <div className="border-t border-sand pt-6">
                <h3 className="text-sm text-graphite/60 mb-3">Standaard adres</h3>
                <div className="text-graphite">
                  <p>{customer.defaultAddress.address1}</p>
                  {customer.defaultAddress.address2 && (
                    <p>{customer.defaultAddress.address2}</p>
                  )}
                  <p>
                    {customer.defaultAddress.city}, {customer.defaultAddress.zip}
                  </p>
                  <p>Nederland</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
