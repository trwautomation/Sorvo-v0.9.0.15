'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import Link from 'next/link';
import { Trash2, Minus, Plus, ShoppingBag, AlertTriangle, X, RefreshCw } from 'lucide-react';
import { getCart, updateCartItemQuantity, removeFromCart, saveCart, type CartItem } from '@/lib/cart';
import { formatPrice } from '@/lib/format';

interface ResolvedCartItem {
  variantId: string;
  quantity: number;
  available: boolean;
  title: string;
  variantTitle: string;
  price: string;
  currencyCode: string;
  compareAtPrice: string | null;
  image: string | null;
  handle: string;
  productId: string;
}

interface RemovedItem {
  variantId: string;
  title: string;
  reason: string;
}

type LoadingPhase = 'initial' | 'resolving' | 'ready';
type ErrorState = 'none' | 'resolve-error';

export default function CartClient() {
  const [localCart, setLocalCart] = useState<CartItem[]>([]);
  const [resolvedItems, setResolvedItems] = useState<ResolvedCartItem[]>([]);
  const [removedItems, setRemovedItems] = useState<RemovedItem[]>([]);
  const [currencyCode, setCurrencyCode] = useState('EUR');
  const [loadingPhase, setLoadingPhase] = useState<LoadingPhase>('initial');
  const [errorState, setErrorState] = useState<ErrorState>('none');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [tempQuantities, setTempQuantities] = useState<Record<string, number | ''>>({});
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showTermsError, setShowTermsError] = useState(false);
  const [showRemovedBanner, setShowRemovedBanner] = useState(true);

  const resolvedItemsRef = useRef<ResolvedCartItem[]>([]);
  const isBackgroundResolvingRef = useRef(false);

  useEffect(() => {
    resolvedItemsRef.current = resolvedItems;
  }, [resolvedItems]);

  const resolveCart = useCallback(async (items: CartItem[], isInitial = true) => {
    if (items.length === 0) {
      setResolvedItems([]);
      setRemovedItems([]);
      setLoadingPhase('ready');
      return;
    }

    if (isInitial) {
      setLoadingPhase('initial');
    }
    setErrorState('none');
    setErrorMessage(null);

    try {
      const response = await fetch('/api/cart/resolve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      });

      if (!response.ok) {
        throw new Error('Failed to resolve cart');
      }

      const data = await response.json();

      setResolvedItems(data.items);
      setRemovedItems(data.removedItems || []);
      setCurrencyCode(data.currencyCode || 'EUR');

      if (data.removedItems && data.removedItems.length > 0) {
        const remainingVariantIds = new Set(data.items.map((item: ResolvedCartItem) => item.variantId));
        const updatedLocalCart = items.filter(item => remainingVariantIds.has(item.variantId));
        saveCart(updatedLocalCart);
        setLocalCart(updatedLocalCart);
        setShowRemovedBanner(true);
      }

      setLoadingPhase('ready');
    } catch (error) {
      console.error('Cart resolution error:', error);
      setErrorState('resolve-error');
      setErrorMessage('Kan de actuele prijzen niet laden. Je winkelwagen is bewaard.');
      setLoadingPhase('ready');
    }
  }, []);

  const resolveCartSilently = useCallback(async (items: CartItem[]) => {
    if (isBackgroundResolvingRef.current || items.length === 0) {
      return;
    }

    isBackgroundResolvingRef.current = true;

    try {
      const response = await fetch('/api/cart/resolve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      });

      if (!response.ok) {
        throw new Error('Failed to resolve cart');
      }

      const data = await response.json();

      setResolvedItems(data.items);
      setRemovedItems(data.removedItems || []);
      setCurrencyCode(data.currencyCode || 'EUR');

      if (data.removedItems && data.removedItems.length > 0) {
        const remainingVariantIds = new Set(data.items.map((item: ResolvedCartItem) => item.variantId));
        const updatedLocalCart = items.filter(item => remainingVariantIds.has(item.variantId));
        saveCart(updatedLocalCart);
        setLocalCart(updatedLocalCart);
        setShowRemovedBanner(true);
      }
    } catch (error) {
      console.error('Background cart resolution error:', error);
    } finally {
      isBackgroundResolvingRef.current = false;
    }
  }, []);

  useEffect(() => {
    const items = getCart();
    setLocalCart(items);
    resolveCart(items, true);

    const handleCartUpdate = () => {
      const updatedItems = getCart();
      setLocalCart(updatedItems);

      const knownVariantIds = new Set(resolvedItemsRef.current.map(i => i.variantId));
      const hasNewVariants = updatedItems.some(item => !knownVariantIds.has(item.variantId));

      if (hasNewVariants) {
        resolveCartSilently(updatedItems);
      }
    };

    window.addEventListener('cart-updated', handleCartUpdate);
    return () => window.removeEventListener('cart-updated', handleCartUpdate);
  }, [resolveCart, resolveCartSilently]);

  const handleQuantityChange = (variantId: string, newQuantity: number) => {
    updateCartItemQuantity(variantId, newQuantity);
    setTempQuantities(prev => ({ ...prev, [variantId]: newQuantity }));

    setResolvedItems(prev =>
      prev.map(item =>
        item.variantId === variantId
          ? { ...item, quantity: newQuantity }
          : item
      ).filter(item => item.quantity > 0)
    );
  };

  const handleRemove = (variantId: string) => {
    removeFromCart(variantId);
    setResolvedItems(prev => prev.filter(item => item.variantId !== variantId));
  };

  const handleRetry = () => {
    resolveCart(localCart);
  };

  const getTotal = () => {
    return resolvedItems.reduce((total, item) => {
      return total + parseFloat(item.price) * item.quantity;
    }, 0);
  };

  const isEmpty = localCart.length === 0;

  if (loadingPhase === 'initial') {
    return (
      <div className="bg-linen min-h-screen">
        <div className="bg-linen border-b border-charcoal/[0.12]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <Link href="/producten" className="text-graphite/70 hover:text-graphite font-medium transition-colors">
              ← Verder Winkelen
            </Link>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
          <div className="animate-pulse space-y-4">
            <div className="h-10 bg-charcoal/10 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                <div className="h-40 bg-charcoal/10 rounded"></div>
                <div className="h-40 bg-charcoal/10 rounded"></div>
              </div>
              <div className="h-64 bg-charcoal/10 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-linen min-h-screen">
      <div className="bg-linen border-b border-charcoal/[0.12]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link href="/producten" className="text-graphite/70 hover:text-graphite font-medium transition-colors">
            ← Verder Winkelen
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {errorState === 'resolve-error' && (
          <div className="mb-6 bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-amber-800 font-medium">Kan de actuele prijzen niet laden</p>
              <p className="text-amber-700 text-sm mt-1">
                {errorMessage || 'Er was een probleem met de verbinding naar onze servers. Je winkelwagen is bewaard.'}
              </p>
            </div>
            <button
              onClick={handleRetry}
              className="flex items-center gap-2 text-amber-700 hover:text-amber-800 font-medium text-sm"
            >
              <RefreshCw className="w-4 h-4" />
              Opnieuw Proberen
            </button>
          </div>
        )}

        {removedItems.length > 0 && showRemovedBanner && (
          <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-blue-800 font-medium">
                    {removedItems.length === 1
                      ? '1 artikel is verwijderd uit je winkelwagen'
                      : `${removedItems.length} artikelen zijn verwijderd uit je winkelwagen`}
                  </p>
                  <p className="text-blue-700 text-sm mt-1">
                    Sommige producten zijn niet langer beschikbaar.
                  </p>
                  <ul className="mt-2 space-y-1">
                    {removedItems.map((item) => (
                      <li key={item.variantId} className="text-blue-700 text-sm">
                        {item.title} - {item.reason}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <button
                onClick={() => setShowRemovedBanner(false)}
                className="text-blue-600 hover:text-blue-800"
                aria-label="Sluiten"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        <h1 className="text-3xl lg:text-4xl font-bold text-charcoal mb-8">Winkelwagen</h1>

        {isEmpty ? (
          <div className="bg-white border border-charcoal/[0.11] rounded-lg p-12 text-center">
            <ShoppingBag className="w-16 h-16 text-charcoal/30 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-charcoal mb-2">Je winkelwagen is leeg</h2>
            <p className="text-graphite/70 mb-6">
              {removedItems.length > 0
                ? 'Artikelen zijn verwijderd omdat ze niet langer beschikbaar zijn.'
                : 'Voeg producten toe om te beginnen'}
            </p>
            <Link
              href="/producten"
              className="inline-block bg-charcoal text-linen px-8 py-3 rounded-md font-medium hover:bg-charcoal/90 transition-colors"
            >
              Bekijk Producten
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {resolvedItems.map((item) => (
                <div
                  key={item.variantId}
                  className="bg-white border border-charcoal/[0.11] rounded-lg p-6"
                >
                  <div className="flex gap-6">
                    {item.image && (
                      <Link href={`/producten/${item.handle}`} className="flex-shrink-0">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-24 h-24 object-cover rounded-md hover:opacity-80 transition-opacity"
                        />
                      </Link>
                    )}

                    <div className="flex-1 min-w-0">
                      <Link href={`/producten/${item.handle}`} className="group">
                        <h3 className="font-semibold text-charcoal group-hover:text-graphite transition-colors">
                          {item.title}
                        </h3>
                        {item.variantTitle !== 'Default Title' && (
                          <p className="text-sm text-graphite/70 mt-1">{item.variantTitle}</p>
                        )}
                      </Link>

                      <p className="text-lg font-medium text-charcoal mt-2">
                        {errorState === 'resolve-error' ? (
                          <span className="text-graphite/50">Prijs niet beschikbaar</span>
                        ) : (
                          formatPrice(item.price, item.currencyCode)
                        )}
                      </p>

                      <div className="hidden sm:flex items-center gap-4 mt-4">
                        <div className="flex items-center border border-charcoal/[0.2] rounded-md">
                          <button
                            onClick={() => handleQuantityChange(item.variantId, item.quantity - 1)}
                            className="p-2 hover:bg-charcoal/5 transition-colors"
                            aria-label="Verminder aantal"
                          >
                            <Minus className="w-4 h-4 text-charcoal" />
                          </button>
                          <input
                            type="number"
                            min="0"
                            max="999"
                            value={tempQuantities[item.variantId] !== undefined ? (tempQuantities[item.variantId] === 0 ? '' : tempQuantities[item.variantId]) : item.quantity}
                            onChange={(e) => {
                              const inputValue = e.target.value;

                              if (inputValue === '') {
                                setTempQuantities(prev => ({ ...prev, [item.variantId]: 0 }));
                                return;
                              }

                              const value = parseInt(inputValue);
                              if (!isNaN(value) && value >= 0) {
                                setTempQuantities(prev => ({ ...prev, [item.variantId]: value }));
                                if (value > 0) {
                                  handleQuantityChange(item.variantId, value);
                                }
                              }
                            }}
                            onBlur={() => {
                              const tempQty = tempQuantities[item.variantId];
                              if (tempQty === 0 || tempQty === '') {
                                handleQuantityChange(item.variantId, 1);
                              }
                            }}
                            className="w-16 py-2 text-charcoal font-medium text-center border-0 focus:outline-none focus:ring-0"
                          />
                          <button
                            onClick={() => handleQuantityChange(item.variantId, item.quantity + 1)}
                            className="p-2 hover:bg-charcoal/5 transition-colors"
                            aria-label="Verhoog aantal"
                          >
                            <Plus className="w-4 h-4 text-charcoal" />
                          </button>
                        </div>

                        <button
                          onClick={() => handleRemove(item.variantId)}
                          className="text-graphite/70 hover:text-red-600 transition-colors flex items-center gap-2 text-sm font-medium"
                        >
                          <Trash2 className="w-4 h-4" />
                          Verwijderen
                        </button>
                      </div>
                    </div>

                    <div className="hidden sm:block text-right">
                      <p className="text-lg font-semibold text-charcoal">
                        {errorState === 'resolve-error' ? (
                          <span className="text-graphite/50">--</span>
                        ) : (
                          formatPrice((parseFloat(item.price) * item.quantity).toString(), item.currencyCode)
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:hidden items-center justify-between mt-4 pt-4 border-t border-charcoal/[0.12]">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center border border-charcoal/[0.2] rounded-md">
                        <button
                          onClick={() => handleQuantityChange(item.variantId, item.quantity - 1)}
                          className="p-2 hover:bg-charcoal/5 transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-4 h-4 text-charcoal" />
                        </button>
                        <input
                          type="number"
                          min="0"
                          max="999"
                          value={tempQuantities[item.variantId] !== undefined ? (tempQuantities[item.variantId] === 0 ? '' : tempQuantities[item.variantId]) : item.quantity}
                          onChange={(e) => {
                            const inputValue = e.target.value;

                            if (inputValue === '') {
                              setTempQuantities(prev => ({ ...prev, [item.variantId]: 0 }));
                              return;
                            }

                            const value = parseInt(inputValue);
                            if (!isNaN(value) && value >= 0) {
                              setTempQuantities(prev => ({ ...prev, [item.variantId]: value }));
                              if (value > 0) {
                                handleQuantityChange(item.variantId, value);
                              }
                            }
                          }}
                          onBlur={() => {
                            const tempQty = tempQuantities[item.variantId];
                            if (tempQty === 0 || tempQty === '') {
                              handleQuantityChange(item.variantId, 1);
                            }
                          }}
                          className="w-16 py-2 text-charcoal font-medium text-center border-0 focus:outline-none focus:ring-0"
                        />
                        <button
                          onClick={() => handleQuantityChange(item.variantId, item.quantity + 1)}
                          className="p-2 hover:bg-charcoal/5 transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-4 h-4 text-charcoal" />
                        </button>
                      </div>

                      <button
                        onClick={() => handleRemove(item.variantId)}
                        className="text-graphite/70 hover:text-red-600 transition-colors flex items-center gap-2 text-sm font-medium"
                      >
                        <Trash2 className="w-4 h-4" />
                        Verwijderen
                      </button>
                    </div>

                    <p className="text-lg font-semibold text-charcoal">
                      {errorState === 'resolve-error' ? (
                        <span className="text-graphite/50">--</span>
                      ) : (
                        formatPrice((parseFloat(item.price) * item.quantity).toString(), item.currencyCode)
                      )}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-1">
              <div className="bg-white border border-charcoal/[0.11] rounded-lg p-6 sticky top-8">
                <h2 className="text-xl font-semibold text-charcoal mb-6">Bestelsamenvatting</h2>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-graphite">
                    <span>Subtotaal</span>
                    <span>
                      {errorState === 'resolve-error' ? (
                        <span className="text-graphite/50">--</span>
                      ) : (
                        formatPrice(getTotal().toString(), currencyCode)
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-graphite">
                    <span>Verzending</span>
                    <span className="text-sm">Berekend bij afrekenen</span>
                  </div>
                </div>

                <div className="border-t border-charcoal/[0.12] pt-4 mb-6">
                  <div className="flex justify-between text-xl font-semibold text-charcoal">
                    <span>Totaal</span>
                    <span>
                      {errorState === 'resolve-error' ? (
                        <span className="text-graphite/50">--</span>
                      ) : (
                        formatPrice(getTotal().toString(), currencyCode)
                      )}
                    </span>
                  </div>
                </div>

                <div className={`mb-4 p-3 rounded-md border-2 transition-colors ${showTermsError ? 'border-red-500' : 'border-transparent'}`}>
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <div className="relative flex items-center justify-center mt-0.5">
                      <input
                        type="checkbox"
                        checked={termsAccepted}
                        onChange={(e) => {
                          setTermsAccepted(e.target.checked);
                          if (e.target.checked) {
                            setShowTermsError(false);
                          }
                        }}
                        className="w-5 h-5 border-2 border-charcoal/30 rounded cursor-pointer checked:bg-charcoal checked:border-charcoal focus:ring-2 focus:ring-charcoal/20 focus:ring-offset-2 transition-all"
                      />
                    </div>
                    <span className="text-sm text-graphite leading-relaxed select-none">
                      Ik heb de{' '}
                      <Link
                        href="/documenten/voorwaarden"
                        className="text-blue-600 hover:text-blue-700 underline font-medium"
                        onClick={(e) => e.stopPropagation()}
                      >
                        Algemene Voorwaarden
                      </Link>
                      {' '}gelezen en ga hiermee akkoord
                    </span>
                  </label>
                </div>

                <button
                  className="w-full bg-charcoal text-linen px-8 py-4 rounded-md text-lg font-medium hover:bg-charcoal/90 transition-colors mb-4 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={errorState === 'resolve-error'}
                  onClick={async () => {
                    if (!termsAccepted) {
                      setShowTermsError(true);
                      return;
                    }

                    try {
                      await fetch('/api/cart/clear-cookie', {
                        method: 'POST',
                      });

                      const lines = resolvedItems.map(item => ({
                        merchandiseId: item.variantId,
                        quantity: item.quantity
                      }));

                      const createResponse = await fetch('/api/cart/create', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ lines })
                      });

                      if (createResponse.ok) {
                        const data = await createResponse.json();
                        if (data.checkoutUrl) {
                          window.location.href = data.checkoutUrl;
                        } else {
                          alert('Checkout URL not available. Please try again.');
                        }
                      } else {
                        alert('Failed to create checkout. Please try again.');
                      }
                    } catch (error) {
                      console.error('Checkout error:', error);
                      alert('An error occurred. Please try again.');
                    }
                  }}
                >
                  {errorState === 'resolve-error' ? 'Afrekenen Niet Beschikbaar' : 'Naar Afrekenen'}
                </button>

                <Link
                  href="/producten"
                  className="block text-center text-graphite/70 hover:text-graphite font-medium transition-colors"
                >
                  Verder Winkelen
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
