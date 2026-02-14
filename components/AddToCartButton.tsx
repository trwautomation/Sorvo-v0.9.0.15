'use client';

import { useState } from 'react';

interface AddToCartButtonProps {
  variantId: string;
  productTitle: string;
}

export function AddToCartButton({ variantId, productTitle }: AddToCartButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cart, setCart] = useState<{ totalQuantity: number; checkoutUrl: string } | null>(null);

  const handleAddToCart = async () => {
    setLoading(true);
    setError(null);

    try {
      const cartId = getCookie('cart_id');

      if (cartId) {
        const response = await fetch('/api/cart/add', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cartId,
            lines: [{ merchandiseId: variantId, quantity: 1 }],
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to add to cart');
        }

        const data = await response.json();
        setCart(data);
      } else {
        const response = await fetch('/api/cart/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            lines: [{ merchandiseId: variantId, quantity: 1 }],
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to create cart');
        }

        const data = await response.json();
        setCart(data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = () => {
    if (cart?.checkoutUrl) {
      window.open(cart.checkoutUrl, '_blank');
    }
  };

  return (
    <div className="space-y-4">
      <button
        onClick={handleAddToCart}
        disabled={loading}
        className="w-full bg-charcoal text-linen px-8 py-4 rounded-md text-lg font-medium hover:bg-charcoal/[0.92] focus:outline-none focus:ring-2 focus:ring-sage/40 transition-all duration-[250ms] disabled:bg-charcoal/30 disabled:text-linen/70 disabled:cursor-not-allowed"
      >
        {loading ? 'Toevoegen...' : 'Toevoegen aan Winkelwagen'}
      </button>

      {error && (
        <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {cart && (
        <div className="bg-sage/20 border border-sage rounded-lg p-4 space-y-3">
          <p className="text-graphite font-semibold">
            Toegevoegd aan winkelwagen! Totaal artikelen: {cart.totalQuantity}
          </p>
          <button
            onClick={handleCheckout}
            className="w-full bg-charcoal text-linen px-6 py-3 rounded-md font-medium hover:bg-charcoal/[0.92] focus:outline-none focus:ring-2 focus:ring-sage/40 transition-all duration-[250ms]"
          >
            Naar Afrekenen
          </button>
        </div>
      )}
    </div>
  );
}

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
  return null;
}
