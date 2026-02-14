'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { QuantityStepper } from './QuantityStepper';
import { addToCart, getCartItemCount, getCart } from '@/lib/cart';

interface BuyBoxProps {
  variantId: string;
  productId: string;
  productTitle: string;
  variantTitle: string;
  price: string;
  currencyCode: string;
  availableForSale: boolean;
  image?: string;
  handle?: string;
}

export function BuyBox({
  variantId,
  productId,
  productTitle,
  variantTitle,
  price,
  currencyCode,
  availableForSale,
  image,
  handle,
}: BuyBoxProps) {
  const [loading, setLoading] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [cartCount, setCartCount] = useState(0);
  const router = useRouter();

  useEffect(() => {
    setCartCount(getCartItemCount(getCart()));

    const handleCartUpdate = () => {
      setCartCount(getCartItemCount(getCart()));
    };

    window.addEventListener('cart-updated', handleCartUpdate);
    return () => window.removeEventListener('cart-updated', handleCartUpdate);
  }, []);

  const handleAddToCart = () => {
    setLoading(true);

    try {
      addToCart({
        variantId,
        productId,
        title: productTitle,
        variantTitle,
        image,
        handle,
      }, quantity);
    } catch (err) {
      console.error('Failed to add to cart:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBuyNow = () => {
    setLoading(true);

    try {
      addToCart({
        variantId,
        productId,
        title: productTitle,
        variantTitle,
        image,
        handle,
      }, quantity);

      router.push('/winkelwagen');
    } catch (err) {
      console.error('Failed to add to cart:', err);
      setLoading(false);
    }
  };

  const handleViewCart = () => {
    router.push('/winkelwagen');
  };

  if (!availableForSale) {
    return (
      <div className="bg-sand/50 text-graphite/70 px-6 py-4 rounded-md text-center font-semibold border border-charcoal/[0.12]">
        Niet Op Voorraad
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <QuantityStepper
        initialQuantity={quantity}
        onChange={setQuantity}
      />

      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={handleAddToCart}
          disabled={loading}
          className="bg-linen text-charcoal border-2 border-charcoal/[0.22] px-6 py-4 rounded-md text-base font-medium hover:bg-charcoal/[0.07] active:bg-charcoal/[0.12] focus:outline-none focus:ring-2 focus:ring-sage/40 focus:ring-offset-2 transition-all duration-200 disabled:bg-charcoal/10 disabled:text-charcoal/50 disabled:cursor-not-allowed disabled:border-charcoal/10"
        >
          {loading ? 'Toevoegen...' : 'Toevoegen aan Winkelwagen'}
        </button>

        <button
          onClick={handleBuyNow}
          disabled={loading}
          className="bg-charcoal text-linen px-6 py-4 rounded-md text-base font-medium hover:bg-charcoal/[0.92] active:bg-charcoal/[0.88] focus:outline-none focus:ring-2 focus:ring-sage/40 focus:ring-offset-2 transition-all duration-200 disabled:bg-charcoal/30 disabled:text-linen/70 disabled:cursor-not-allowed"
        >
          {loading ? 'Verwerken...' : 'Nu Kopen'}
        </button>
      </div>

      {cartCount > 0 && (
        <button
          onClick={handleViewCart}
          className="w-full bg-linen text-charcoal border-2 border-charcoal/[0.22] px-8 py-4 rounded-md text-base font-medium hover:bg-charcoal/[0.07] focus:outline-none focus:ring-2 focus:ring-sage/40 focus:ring-offset-2 transition-all duration-200"
        >
          Bekijk Winkelwagen ({cartCount})
        </button>
      )}
    </div>
  );
}
