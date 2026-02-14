'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { formatPrice } from '@/lib/format';
import { Customer, Order } from '@/lib/accountTypes';
import { CustomerDetailsSection } from './CustomerDetailsSection';

interface AccountDisplayProps {
  customer: Customer;
  orders: Order[];
  onCustomerUpdate?: (updatedData: Partial<Customer>) => Promise<void>;
}

const ORDERS_PER_PAGE = 5;

export function AccountDisplay({ customer, orders, onCustomerUpdate }: AccountDisplayProps) {
  const [displayCount, setDisplayCount] = useState(ORDERS_PER_PAGE);
  const ordersRef = useRef<HTMLDivElement>(null);

  const visibleOrders = orders.slice(0, displayCount);
  const hasMore = orders.length > displayCount;
  const allLoaded = displayCount >= orders.length && orders.length > ORDERS_PER_PAGE;

  const handleLoadMore = () => {
    setDisplayCount(prev => Math.min(prev + ORDERS_PER_PAGE, orders.length));
  };

  const handleCollapse = () => {
    setDisplayCount(ORDERS_PER_PAGE);
    setTimeout(() => {
      const element = ordersRef.current;
      if (element) {
        const yOffset = -80;
        const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }, 0);
  };

  return (
    <div className="min-h-screen bg-linen">
      <div className="bg-linen border-b border-charcoal/[0.12]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link href="/producten" className="text-graphite/70 hover:text-graphite font-medium transition-colors">
            ← Verder winkelen
          </Link>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-graphite">
            Welkom terug, {customer.firstName}
          </h1>
        </div>

        <CustomerDetailsSection
          customer={customer}
          onUpdate={onCustomerUpdate}
        />

        <div ref={ordersRef} className="bg-white rounded-2xl shadow-sm border border-sand overflow-hidden">
          <div className="px-8 py-6 border-b border-sand">
          <h2 className="text-2xl font-bold text-graphite">
              Recente bestellingen
            </h2>
          </div>

          {orders.length === 0 ? (
            <div className="px-8 py-12 text-center">
              <p className="text-graphite/70 mb-6">
                Je hebt nog geen bestellingen geplaatst.
              </p>
              <Link
                href="/producten"
                className="inline-flex items-center justify-center px-6 py-3 bg-charcoal text-linen font-medium rounded-lg hover:bg-graphite transition-colors"
              >
                Begin met winkelen
              </Link>
            </div>
          ) : (
            <>
              <div className="divide-y divide-sand">
                {visibleOrders.map((order) => {
                  const fulfillmentStatus = order.fulfillments.edges[0]?.node.status || 'PENDING';
                  const lineItems = order.lineItems.edges;

                  return (
                    <div key={order.id} className="px-8 py-6 hover:bg-linen transition-colors">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-graphite mb-1">
                            Bestelling #{order.number}
                          </h3>
                          <p className="text-sm text-graphite/60">
                            {new Date(order.processedAt).toLocaleDateString('nl-NL', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-graphite">
                            {formatPrice(order.totalPrice.amount, order.totalPrice.currencyCode)}
                          </p>
                          <span className={`inline-block px-3 py-1 text-xs font-medium rounded-full mt-2 ${
                            fulfillmentStatus === 'SUCCESS'
                              ? 'bg-sage/20 text-sage'
                              : fulfillmentStatus === 'IN_PROGRESS'
                              ? 'bg-rust/20 text-rust'
                              : 'bg-sand text-graphite'
                          }`}>
                            {fulfillmentStatus.replace('_', ' ')}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        {lineItems.slice(0, 3).map(({ node: item }, idx) => (
                          <p key={idx} className="text-sm text-graphite/70">
                            {item.quantity}x {item.title}
                          </p>
                        ))}
                        {lineItems.length > 3 && (
                          <p className="text-sm text-graphite/50">
                            + {lineItems.length - 3} meer producten
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {hasMore && (
                <div className="px-8 py-6 border-t border-sand">
                  <button
                    onClick={handleLoadMore}
                    className="w-full py-3 px-6 bg-linen hover:bg-sand text-graphite font-medium rounded-lg transition-colors"
                  >
                    Meer bestellingen laden
                  </button>
                </div>
              )}

              {allLoaded && (
                <div className="px-8 py-6 border-t border-sand">
                  <button
                    onClick={handleCollapse}
                    className="w-full py-3 px-6 bg-linen hover:bg-sand text-graphite font-medium rounded-lg transition-colors"
                  >
                    Bestelgeschiedenis inklappen
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        <div className="mt-8 text-center">
          <form action="/api/auth/shopify/logout" method="POST">
            <button
              type="submit"
              className="text-graphite/70 hover:text-graphite font-medium transition-colors"
            >
              Uitloggen
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
