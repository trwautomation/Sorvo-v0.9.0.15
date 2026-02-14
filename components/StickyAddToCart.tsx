'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { formatPrice } from '@/lib/format';

interface StickyAddToCartProps {
  productTitle: string;
  price: string;
  currencyCode: string;
  imageUrl?: string;
  onAddToCart: () => void;
  loading?: boolean;
}

export function StickyAddToCart({
  productTitle,
  price,
  currencyCode,
  imageUrl,
  onAddToCart,
  loading = false
}: StickyAddToCartProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const buyBox = document.getElementById('main-buy-box');
      if (buyBox) {
        const rect = buyBox.getBoundingClientRect();
        setIsVisible(rect.bottom < 0);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <div
        id="sticky-add-to-cart"
        className={`hidden lg:block fixed top-16 left-0 right-0 z-40 bg-charcoal/[0.92] backdrop-blur-sm border-b border-charcoal/20 transition-transform duration-300 ${
          isVisible ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-1 min-w-0">
              {imageUrl && (
                <div className="w-12 h-12 relative rounded-md overflow-hidden flex-shrink-0 border border-linen/20">
                  <Image
                    src={imageUrl}
                    alt={productTitle}
                    fill
                    className="object-cover"
                  />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h3 className="text-linen/[0.98] font-medium truncate">{productTitle}</h3>
                <p className="text-linen/75 text-sm">{formatPrice(price, currencyCode)}</p>
              </div>
            </div>

            <button
              onClick={onAddToCart}
              disabled={loading}
              className="bg-linen text-charcoal px-6 py-2.5 rounded-md font-medium hover:bg-linen/[0.92] focus:outline-none focus:ring-2 focus:ring-sage/40 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
            >
              {loading ? 'Toevoegen...' : 'Nu Kopen'}
            </button>
          </div>
        </div>
      </div>

      <div
        className={`lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-charcoal/[0.92] backdrop-blur-sm border-t border-charcoal/20 transition-transform duration-300 ${
          isVisible ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="px-4 py-3 sm:py-4 safe-area-inset-bottom">
          <div className="flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-linen/[0.98] font-medium text-sm truncate">{productTitle}</p>
              <p className="text-linen/75 text-xs">{formatPrice(price, currencyCode)}</p>
            </div>
            <button
              onClick={onAddToCart}
              disabled={loading}
              className="bg-linen text-charcoal px-4 py-2.5 sm:px-6 sm:py-3 rounded-md font-medium text-sm sm:text-base hover:bg-linen/[0.92] focus:outline-none focus:ring-2 focus:ring-sage/40 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap flex-shrink-0"
            >
              {loading ? 'Toevoegen...' : 'Nu Kopen'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
