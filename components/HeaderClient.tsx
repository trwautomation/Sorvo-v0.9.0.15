'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, User, ChevronDown } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState, useRef } from 'react';
import { getCartItemCount, getCart } from '@/lib/cart';

interface Collection {
  id: string;
  handle: string;
  title: string;
}

interface HeaderClientProps {
  collections: Collection[];
}

export function HeaderClient({ collections }: HeaderClientProps) {
  const [cartCount, setCartCount] = useState(0);
  const [showCollections, setShowCollections] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const collectionsRef = useRef<HTMLDivElement>(null);
  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setCartCount(getCartItemCount(getCart()));

    const handleCartUpdate = () => {
      setCartCount(getCartItemCount(getCart()));
    };

    window.addEventListener('cart-updated', handleCartUpdate);
    return () => window.removeEventListener('cart-updated', handleCartUpdate);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (collectionsRef.current && !collectionsRef.current.contains(event.target as Node)) {
        setShowCollections(false);
      }
    };

    if (showCollections) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
    };
  }, [showCollections]);

  const handleMouseEnter = () => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
    setShowCollections(true);
  };

  const handleMouseLeave = () => {
    hideTimeoutRef.current = setTimeout(() => {
      setShowCollections(false);
    }, 200);
  };

  const isProductsPage = pathname === '/producten' || pathname?.startsWith('/producten/');
  const isAboutPage = pathname === '/over-ons';
  const isContactPage = pathname === '/contact';
  const isFAQPage = pathname === '/documenten/faq';
  const isAccountPage = pathname === '/account';
  const isCartPage = pathname === '/winkelwagen';

  return (
    <header className="bg-linen border-b border-sand sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center hover:opacity-80 transition-opacity flex-shrink-0">
            <Image src="/logo.svg" alt="Sorvo" width={197} height={62} className="h-7 sm:h-10 w-auto" />
          </Link>

          <nav className="hidden md:flex items-center space-x-8">
            <div
              className="relative py-4 -my-4"
              ref={collectionsRef}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              <Link
                href="/producten"
                className={`font-medium transition-colors relative py-2 flex items-center gap-1 ${
                  isProductsPage
                    ? 'text-graphite after:absolute after:bottom-[-0.55rem] after:left-0 after:right-0 after:h-0.5 after:bg-sage'
                    : 'text-graphite/70 hover:text-graphite'
                }`}
              >
                Producten
                {collections.length > 0 && <ChevronDown className="w-4 h-4" />}
              </Link>

              {collections.length > 0 && showCollections && (
                <div className="absolute top-full left-0 -mt-2 pt-2 w-56">
                  <div className="bg-white rounded-lg border border-charcoal/[0.12] shadow-lg overflow-hidden">
                    {collections.map((collection, index) => (
                      <Link
                        key={collection.id}
                        href={`/producten?collectie=${collection.handle}`}
                        className={`block px-4 py-3 hover:bg-sand/40 transition-colors text-graphite ${
                          index === 0 ? 'bg-sand/30 font-medium' : ''
                        }`}
                      >
                        {collection.title}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <Link
              href="/over-ons"
              className={`font-medium transition-colors relative py-2 ${
                isAboutPage
                  ? 'text-graphite after:absolute after:bottom-[-0.55rem] after:left-0 after:right-0 after:h-0.5 after:bg-sage'
                  : 'text-graphite/70 hover:text-graphite'
              }`}
            >
              Over Ons
            </Link>
            <Link
              href="/contact"
              className={`font-medium transition-colors relative py-2 ${
                isContactPage
                  ? 'text-graphite after:absolute after:bottom-[-0.55rem] after:left-0 after:right-0 after:h-0.5 after:bg-sage'
                  : 'text-graphite/70 hover:text-graphite'
              }`}
            >
              Contact
            </Link>
            <Link
              href="/documenten/faq"
              className={`font-medium transition-colors relative py-2 ${
                isFAQPage
                  ? 'text-graphite after:absolute after:bottom-[-0.55rem] after:left-0 after:right-0 after:h-0.5 after:bg-sage'
                  : 'text-graphite/70 hover:text-graphite'
              }`}
            >
              FAQ
            </Link>
            <Link
              href="/account"
              className={`p-2 transition-colors relative ${
                isAccountPage
                  ? 'text-graphite after:absolute after:bottom-[-0.55rem] after:left-0 after:right-0 after:h-0.5 after:bg-sage'
                  : 'text-graphite/70 hover:text-graphite'
              }`}
              aria-label="Bekijk account"
            >
              <User className="w-6 h-6" />
            </Link>
            <Link
              href="/winkelwagen"
              className={`relative p-2 transition-colors ${
                isCartPage
                  ? 'text-graphite after:absolute after:bottom-[-0.55rem] after:left-0 after:right-0 after:h-0.5 after:bg-sage'
                  : 'text-graphite/70 hover:text-graphite'
              }`}
              aria-label="Open winkelwagen"
            >
              <ShoppingBag className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-charcoal text-linen text-xs font-semibold rounded-full w-5 h-5 flex items-center justify-center" role="status" aria-live="polite" aria-label={`${cartCount} artikel${cartCount > 1 ? 'en' : ''} in winkelwagen`}>
                  <span aria-hidden="true">
                    {cartCount > 99 ? (
                      <span className="text-[0.6rem] leading-none">
                        99<sup className="text-[0.45rem] font-bold">+</sup>
                      </span>
                    ) : (
                      cartCount
                    )}
                  </span>
                </span>
              )}
            </Link>
          </nav>

          <nav className="flex md:hidden items-center space-x-2">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 text-graphite/70 hover:text-graphite transition-colors"
              aria-label={isMobileMenuOpen ? "Sluit menu" : "Open menu"}
              aria-expanded={isMobileMenuOpen}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <Link
              href="/account"
              className={`p-2 transition-colors ${
                isAccountPage ? 'text-graphite' : 'text-graphite/70 hover:text-graphite'
              }`}
              aria-label="Bekijk account"
            >
              <User className="w-6 h-6" />
            </Link>
            <Link
              href="/winkelwagen"
              className={`relative p-2 transition-colors ${
                isCartPage ? 'text-graphite' : 'text-graphite/70 hover:text-graphite'
              }`}
              aria-label="Open winkelwagen"
            >
              <ShoppingBag className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-charcoal text-linen text-xs font-semibold rounded-full w-5 h-5 flex items-center justify-center" role="status" aria-live="polite" aria-label={`${cartCount} artikel${cartCount > 1 ? 'en' : ''} in winkelwagen`}>
                  <span aria-hidden="true">
                    {cartCount > 99 ? (
                      <span className="text-[0.6rem] leading-none">
                        99<sup className="text-[0.45rem] font-bold">+</sup>
                      </span>
                    ) : (
                      cartCount
                    )}
                  </span>
                </span>
              )}
            </Link>
          </nav>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-sand py-4">
            <div className="space-y-2">
              {collections.map((collection, index) => (
                <Link
                  key={collection.id}
                  href={`/producten?collectie=${collection.handle}`}
                  className={`block transition-colors ${
                    index === 0
                      ? 'px-4 py-2 rounded-lg font-medium bg-sand/50 text-graphite'
                      : 'pl-8 pr-4 py-2 rounded-lg text-graphite/70 hover:bg-sand/30 relative before:absolute before:left-4 before:top-0 before:bottom-0 before:w-px before:bg-sage/40'
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {collection.title}
                </Link>
              ))}
              <div className="pt-2 mt-2 border-t border-sand/60">
                <Link
                  href="/over-ons"
                  className={`block px-4 py-2 rounded-lg font-medium transition-colors ${
                    isAboutPage ? 'bg-sand/50 text-graphite' : 'text-graphite/70 hover:bg-sand/30'
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Over Ons
                </Link>
                <Link
                  href="/contact"
                  className={`block px-4 py-2 rounded-lg font-medium transition-colors ${
                    isContactPage ? 'bg-sand/50 text-graphite' : 'text-graphite/70 hover:bg-sand/30'
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Contact
                </Link>
                <Link
                  href="/documenten/faq"
                  className={`block px-4 py-2 rounded-lg font-medium transition-colors ${
                    isFAQPage ? 'bg-sand/50 text-graphite' : 'text-graphite/70 hover:bg-sand/30'
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  FAQ
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
