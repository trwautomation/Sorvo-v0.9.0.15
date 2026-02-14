'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ProductGallery } from '@/components/ProductGallery';
import { ProductInfo } from '@/components/ProductInfo';
import { ProductPrice } from '@/components/ProductPrice';
import { VariantPicker } from '@/components/VariantPicker';
import { BuyBox } from '@/components/BuyBox';
import { ProductTabs } from '@/components/ProductTabs';
import { StickyAddToCart } from '@/components/StickyAddToCart';
import { ReviewsSection } from '@/components/ReviewsSection';
import { ProductRating } from '@/components/ProductRating';
import { addToCart } from '@/lib/cart';
import { useState } from 'react';


interface ProductImage {
  url: string;
  altText: string | null;
}

interface ProductVariant {
  id: string;
  title: string;
  price: {
    amount: string;
    currencyCode: string;
  };
  compareAtPrice?: {
    amount: string;
    currencyCode: string;
  } | null;
  availableForSale: boolean;
  selectedOptions: Array<{
    name: string;
    value: string;
  }>;
  image?: {
    url: string;
    altText: string | null;
  } | null;
  sku?: string | null;
  weight?: number | null;
  weightUnit?: string | null;
}

interface Product {
  id: string;
  title: string;
  description: string;
  descriptionHtml: string;
  vendor: string;
  productType: string;
  tags: string[];
  images: {
    edges: Array<{
      node: ProductImage;
    }>;
  };
  variants: {
    edges: Array<{
      node: ProductVariant;
    }>;
  };
  priceRange: {
    minVariantPrice: {
      amount: string;
      currencyCode: string;
    };
    maxVariantPrice: {
      amount: string;
      currencyCode: string;
    };
  };
  compareAtPriceRange?: {
    minVariantPrice: {
      amount: string;
      currencyCode: string;
    };
    maxVariantPrice: {
      amount: string;
      currencyCode: string;
    };
  } | null;
}

export interface Review {
  id: string;
  rating: number;
  title: string;
  body: string;
  reviewer: string;
  created_at: string;
  photos: string[];
}

interface ProductDetailClientProps {
  product: Product;
  images: ProductImage[];
  firstVariant: ProductVariant | undefined;
  variantOptions: Array<{ name: string; values: string[] }>;
  hasMultipleVariants: boolean;
  metafields: Record<string, string>;
  handle: string;
  reviews: Review[];
}

export function ProductDetailClient({
  product,
  images,
  firstVariant,
  variantOptions,
  hasMultipleVariants,
  metafields,
  handle,
  reviews,
}: ProductDetailClientProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(firstVariant);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const reviewCount = reviews.length;
  const averageRating = reviewCount > 0
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviewCount
    : 0;

  const handleVariantChange = (selections: Record<string, string>) => {
    const allVariants = product.variants.edges.map(edge => edge.node);
    const matchingVariant = allVariants.find(variant => {
      return variant.selectedOptions.every(option =>
        selections[option.name] === option.value
      );
    });

    if (matchingVariant) {
      setSelectedVariant(matchingVariant);

      if (matchingVariant.image) {
        const imageIndex = images.findIndex(img => img.url === matchingVariant.image?.url);
        if (imageIndex !== -1) {
          setSelectedImageIndex(imageIndex);
        }
      }
    }
  };

  const handleStickyAddToCart = () => {
    if (!selectedVariant) return;

    setLoading(true);

    try {
      addToCart({
        variantId: selectedVariant.id,
        productId: product.id,
        title: product.title,
        variantTitle: selectedVariant.title,
        image: images[0]?.url,
        handle: handle,
      }, 1);

      router.push('/winkelwagen');
    } catch (error) {
      console.error('Error adding to cart:', error);
      setLoading(false);
    }
  };

  return (
    <>
      <div className="bg-linen min-h-screen">
      <div className="bg-linen border-b border-charcoal/[0.12]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link href="/producten" className="text-graphite/70 hover:text-graphite font-medium transition-colors">
            ← Terug naar Producten
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="bg-linen border border-charcoal/[0.11] rounded-lg p-6 lg:p-10 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
            <div>
              <ProductGallery
                images={images}
                productTitle={product.title}
                selectedIndex={selectedImageIndex}
                onImageSelect={setSelectedImageIndex}
              />
            </div>

            <div className="space-y-6" id="main-buy-box">
              <ProductInfo
                title={product.title}
                vendor={product.vendor}
                productType={product.productType}
                tags={product.tags}
              />

              <ProductPrice
                price={selectedVariant?.price.amount || product.priceRange.minVariantPrice.amount}
                currencyCode={selectedVariant?.price.currencyCode || product.priceRange.minVariantPrice.currencyCode}
                compareAtPrice={
                  selectedVariant?.compareAtPrice?.amount &&
                  selectedVariant.compareAtPrice.amount !== '0' &&
                  parseFloat(selectedVariant.compareAtPrice.amount) > 0
                    ? selectedVariant.compareAtPrice.amount
                    : undefined
                }
              />

              <ProductRating averageRating={averageRating} reviewCount={reviewCount} />

              <div className="border-t border-charcoal/[0.12] pt-6 space-y-6">
                {hasMultipleVariants && (
                  <VariantPicker options={variantOptions} onVariantChange={handleVariantChange} />
                )}

                {selectedVariant && (
                  <BuyBox
                    variantId={selectedVariant.id}
                    productId={product.id}
                    productTitle={product.title}
                    variantTitle={selectedVariant.title}
                    price={selectedVariant.price.amount}
                    currencyCode={selectedVariant.price.currencyCode}
                    availableForSale={selectedVariant.availableForSale}
                    image={selectedVariant.image?.url || images[0]?.url}
                    handle={handle}
                  />
                )}
              </div>

            </div>
          </div>

          <div className="mt-12">
            <ProductTabs
              description={product.description}
              descriptionHtml={product.descriptionHtml}
              specifications={metafields.specifications}
              materials={metafields.materials}
              careInstructions={metafields.care_instructions}
            />
          </div>

          <ReviewsSection reviews={reviews} />
        </div>
      </div>

      {selectedVariant && (
        <StickyAddToCart
          productTitle={product.title}
          price={selectedVariant.price.amount}
          currencyCode={selectedVariant.price.currencyCode}
          imageUrl={images[0]?.url}
          onAddToCart={handleStickyAddToCart}
          loading={loading}
        />
      )}
      </div>
    </>
  );
}
