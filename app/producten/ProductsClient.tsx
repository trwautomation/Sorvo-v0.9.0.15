'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { formatPrice } from '@/lib/format';
import { Search, ArrowDownUp, X } from 'lucide-react';
import { Pagination } from '@/components/Pagination';

interface ProductNode {
  id: string;
  handle: string;
  title: string;
  description: string;
  featuredImage: {
    url: string;
    altText: string | null;
  } | null;
  variants: {
    edges: Array<{
      node: {
        price: {
          amount: string;
          currencyCode: string;
        };
        compareAtPrice?: {
          amount: string;
          currencyCode: string;
        } | null;
      };
    }>;
  };
  priceRange: {
    minVariantPrice: {
      amount: string;
      currencyCode: string;
    };
  };
  compareAtPriceRange?: {
    minVariantPrice: {
      amount: string;
      currencyCode: string;
    };
  } | null;
  createdAt?: string;
  totalInventory?: number;
}

type SortOption = 'newest' | 'oldest' | 'price-low' | 'price-high' | 'best-seller';

interface Collection {
  id: string;
  handle: string;
  title: string;
  description: string;
}

interface ProductsClientProps {
  products: ProductNode[];
  collections: Collection[];
  selectedCollection?: string;
  currentPage: number;
  totalPages: number;
}

export function ProductsClient({ products, collections, selectedCollection: initialCollection, currentPage, totalPages }: ProductsClientProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [selectedCollection, setSelectedCollection] = useState<string>(initialCollection || '');
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const filterMenuRef = useRef<HTMLDivElement>(null);
  const isClosingMenuRef = useRef(false);

  useEffect(() => {
    setSelectedCollection(initialCollection || '');
  }, [initialCollection]);

  const uniqueCollections = useMemo(() => {
    const seen = new Set<string>();
    return collections.filter(collection => {
      const titleLower = collection.title.toLowerCase();
      if (seen.has(titleLower)) {
        return false;
      }
      seen.add(titleLower);
      return true;
    });
  }, [collections]);

  useEffect(() => {
    const savedScrollPosition = sessionStorage.getItem('productsScrollPosition');
    if (savedScrollPosition) {
      window.scrollTo(0, parseInt(savedScrollPosition, 10));
      sessionStorage.removeItem('productsScrollPosition');
    }

    const params = new URLSearchParams(window.location.search);
    const collectionParam = params.get('collectie');
    if (collectionParam) {
      setSelectedCollection(collectionParam);
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (showFilterMenu && filterMenuRef.current && !filterMenuRef.current.contains(event.target as Node)) {
        event.preventDefault();
        event.stopPropagation();
        isClosingMenuRef.current = true;
        setShowFilterMenu(false);
        setTimeout(() => {
          isClosingMenuRef.current = false;
        }, 100);
      }
    };

    const handleClickCapture = (event: MouseEvent | TouchEvent) => {
      if (showFilterMenu && filterMenuRef.current && !filterMenuRef.current.contains(event.target as Node)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    if (showFilterMenu) {
      document.addEventListener('mousedown', handleClickOutside, true);
      document.addEventListener('touchstart', handleClickOutside, true);
      document.addEventListener('click', handleClickCapture, true);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside, true);
      document.removeEventListener('touchstart', handleClickOutside, true);
      document.removeEventListener('click', handleClickCapture, true);
    };
  }, [showFilterMenu]);

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = products;

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = products.filter(
        (product) =>
          product.title.toLowerCase().includes(query)
      );
    }

    const sorted = [...filtered];

    switch (sortBy) {
      case 'newest':
        sorted.sort((a, b) => {
          const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return dateB - dateA;
        });
        break;
      case 'oldest':
        sorted.sort((a, b) => {
          const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return dateA - dateB;
        });
        break;
      case 'price-low':
        sorted.sort((a, b) => {
          return parseFloat(a.priceRange.minVariantPrice.amount) - parseFloat(b.priceRange.minVariantPrice.amount);
        });
        break;
      case 'price-high':
        sorted.sort((a, b) => {
          return parseFloat(b.priceRange.minVariantPrice.amount) - parseFloat(a.priceRange.minVariantPrice.amount);
        });
        break;
      case 'best-seller':
        sorted.sort((a, b) => {
          const inventoryA = a.totalInventory ?? 0;
          const inventoryB = b.totalInventory ?? 0;
          return inventoryB - inventoryA;
        });
        break;
    }

    return sorted;
  }, [products, searchQuery, sortBy]);

  return (
    <div className="bg-linen">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-graphite mb-6">Producten</h1>

          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-graphite/40" />
              <input
                type="text"
                placeholder="Zoek producten..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-12 py-3 rounded-xl border border-charcoal/[0.12] bg-white text-graphite placeholder:text-graphite/40 focus:outline-none focus:ring-2 focus:ring-charcoal/20 focus:border-charcoal/30 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-graphite/40 hover:text-graphite transition-colors"
                  aria-label="Zoekopdracht wissen"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            <div className="relative" ref={filterMenuRef}>
              <button
                onClick={() => setShowFilterMenu(!showFilterMenu)}
                className="flex items-center justify-center px-4 py-3 rounded-xl border border-charcoal/[0.12] bg-white text-graphite hover:bg-sand/30 transition-colors"
                aria-label="Filter producten"
                aria-expanded={showFilterMenu}
                aria-haspopup="true"
              >
                <ArrowDownUp className={`w-5 h-5 transition-transform duration-300 ${showFilterMenu ? 'rotate-x-180' : ''}`} />
              </button>

              {showFilterMenu && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl border border-charcoal/[0.12] shadow-lg overflow-hidden z-10" role="group" aria-label="Sorteer- en filteropties">
                  <button
                    onClick={() => {
                      setSortBy('best-seller');
                      setShowFilterMenu(false);
                    }}
                    className={`w-full text-left px-4 py-3 hover:bg-sand/30 transition-colors ${
                      sortBy === 'best-seller' ? 'bg-sand/20 font-semibold' : ''
                    }`}
                  >
                    Bestsellers
                  </button>
                  <button
                    onClick={() => {
                      setSortBy('price-high');
                      setShowFilterMenu(false);
                    }}
                    className={`w-full text-left px-4 py-3 hover:bg-sand/30 transition-colors ${
                      sortBy === 'price-high' ? 'bg-sand/20 font-semibold' : ''
                    }`}
                  >
                    Prijs: Hoog naar Laag
                  </button>
                  <button
                    onClick={() => {
                      setSortBy('price-low');
                      setShowFilterMenu(false);
                    }}
                    className={`w-full text-left px-4 py-3 hover:bg-sand/30 transition-colors ${
                      sortBy === 'price-low' ? 'bg-sand/20 font-semibold' : ''
                    }`}
                  >
                    Prijs: Laag naar Hoog
                  </button>
                  <button
                    onClick={() => {
                      setSortBy('newest');
                      setShowFilterMenu(false);
                    }}
                    className={`w-full text-left px-4 py-3 hover:bg-sand/30 transition-colors ${
                      sortBy === 'newest' ? 'bg-sand/20 font-semibold' : ''
                    }`}
                  >
                    Nieuwste Eerst
                  </button>
                  <button
                    onClick={() => {
                      setSortBy('oldest');
                      setShowFilterMenu(false);
                    }}
                    className={`w-full text-left px-4 py-3 hover:bg-sand/30 transition-colors ${
                      sortBy === 'oldest' ? 'bg-sand/20 font-semibold' : ''
                    }`}
                  >
                    Oudste Eerst
                  </button>
                </div>
              )}
            </div>
          </div>

          {uniqueCollections.length > 0 && (
            <div className="mt-4 flex overflow-x-auto scrollbar-hide gap-2 -mx-5 px-5 sm:-mx-6 sm:px-6 lg:flex-wrap lg:mx-0 lg:px-0">
              {uniqueCollections.map((collection) => (
                <button
                  key={collection.id}
                  onClick={() => {
                    const isAllProducts = collection.handle === 'alle-producten' || collection.handle === 'all-products';
                    if (isAllProducts) {
                      setSelectedCollection('');
                      router.push('/producten');
                    } else {
                      setSelectedCollection(collection.handle);
                      router.push(`/producten?collectie=${collection.handle}`);
                    }
                  }}
                  className={`flex-none px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    (selectedCollection === collection.handle) ||
                    (!selectedCollection && (collection.handle === 'alle-producten' || collection.handle === 'all-products'))
                      ? 'bg-charcoal text-linen'
                      : 'bg-white border border-charcoal/[0.12] text-graphite hover:bg-sand/30'
                  }`}
                >
                  {collection.title}
                </button>
              ))}
            </div>
          )}

          {searchQuery && (
            <p className="mt-4 text-sm text-graphite/60">
              Gevonden {filteredAndSortedProducts.length} {filteredAndSortedProducts.length === 1 ? 'product' : 'producten'}
            </p>
          )}
        </div>

        {filteredAndSortedProducts.length === 0 ? (
          <div className="text-center py-16">
            <h2 className="text-2xl font-bold text-graphite mb-2">Geen producten gevonden</h2>
            <p className="text-graphite/60 mb-6">Probeer je zoekopdracht of filters aan te passen</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSortBy('newest');
                setSelectedCollection('');
                router.push('/producten');
              }}
              className="px-6 py-3 bg-charcoal text-linen rounded-xl hover:bg-charcoal/90 transition-colors"
            >
              Wis Filters
            </button>
          </div>
        ) : (
          <>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6 lg:gap-8">
            {filteredAndSortedProducts.map((product) => (
              <Link
                key={product.id}
                href={`/producten/${product.handle}`}
                onClick={(e) => {
                  if (isClosingMenuRef.current) {
                    e.preventDefault();
                    return;
                  }
                  sessionStorage.setItem('productsScrollPosition', window.scrollY.toString());
                }}
                className="group bg-linen rounded-xl overflow-hidden border border-charcoal/[0.12] hover:border-charcoal/[0.20] active:scale-[0.98] sm:hover:-translate-y-0.5 transition-all duration-200 hover:shadow-[0_8px_16px_rgba(55,81,95,0.10)]"
              >
                <div className="aspect-square relative bg-sand/30">
                  {product.featuredImage ? (
                    <Image
                      src={product.featuredImage.url}
                      alt={product.featuredImage.altText || product.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-graphite/40">
                      Geen afbeelding
                    </div>
                  )}
                  {(() => {
                    const firstVariant = product.variants.edges[0]?.node;
                    const price = firstVariant?.price;
                    const compareAtPrice = firstVariant?.compareAtPrice;

                    if (compareAtPrice && price && parseFloat(compareAtPrice.amount) > parseFloat(price.amount)) {
                      const savings = Math.round(((parseFloat(compareAtPrice.amount) - parseFloat(price.amount)) / parseFloat(compareAtPrice.amount)) * 100);
                      return (
                        <div className="absolute top-2 right-2 sm:top-3 sm:right-3">
                          <span className="inline-flex items-center px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full bg-sage backdrop-blur-sm text-graphite text-xs sm:text-sm font-semibold shadow-md">
                            Bespaar {savings}%
                          </span>
                        </div>
                      );
                    }
                    return null;
                  })()}
                </div>
                <div className="p-4 sm:p-5">
                  <h3 className="text-base sm:text-lg font-semibold text-graphite leading-snug mb-2 sm:mb-3">
                    {product.title}
                  </h3>
                  <div className="flex items-baseline gap-2 flex-wrap">
                    {(() => {
                      const firstVariant = product.variants.edges[0]?.node;
                      const price = firstVariant?.price;
                      const compareAtPrice = firstVariant?.compareAtPrice;

                      return (
                        <>
                          <p className="text-sm sm:text-base font-medium text-graphite/85">
                            {price ? formatPrice(price.amount, price.currencyCode) : 'N/A'}
                          </p>
                          {compareAtPrice && price && parseFloat(compareAtPrice.amount) > parseFloat(price.amount) && (
                            <p className="text-xs sm:text-sm text-graphite/40 line-through">
                              {formatPrice(compareAtPrice.amount, compareAtPrice.currencyCode)}
                            </p>
                          )}
                        </>
                      );
                    })()}
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <Pagination currentPage={currentPage} totalPages={totalPages} collection={selectedCollection || undefined} />
          </>
        )}
      </div>
    </div>
  );
}
