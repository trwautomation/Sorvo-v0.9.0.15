import Link from 'next/link';
import Image from 'next/image';
import { formatPrice } from '@/lib/format';

interface ProductNode {
  id: string;
  handle: string;
  title: string;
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
}

interface ProductCardProps {
  product: ProductNode;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const firstVariant = product.variants.edges[0]?.node;
  const price = firstVariant?.price;
  const compareAtPrice = firstVariant?.compareAtPrice;

  const hasSavings = compareAtPrice && price && parseFloat(compareAtPrice.amount) > parseFloat(price.amount);
  const savings = hasSavings
    ? Math.round(((parseFloat(compareAtPrice.amount) - parseFloat(price.amount)) / parseFloat(compareAtPrice.amount)) * 100)
    : 0;

  return (
    <Link
      href={`/producten/${product.handle}`}
      className="group flex flex-col h-full bg-linen rounded-xl overflow-hidden border border-charcoal/[0.12] hover:border-charcoal/[0.20] active:scale-[0.98] sm:hover:-translate-y-1 transition-all duration-200 hover:shadow-[0_12px_24px_rgba(55,81,95,0.15)]"
    >
      <div className="aspect-square relative bg-sand/30 flex-shrink-0">
        {product.featuredImage ? (
          <Image
            src={product.featuredImage.url}
            alt={product.featuredImage.altText || product.title}
            fill
            priority={priority}
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-graphite/40">
            Geen afbeelding
          </div>
        )}
        {hasSavings && (
          <div className="absolute top-2 right-2 sm:top-3 sm:right-3">
            <span className="inline-flex items-center px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full bg-sage backdrop-blur-sm text-graphite text-xs sm:text-sm font-semibold shadow-md">
              Bespaar {savings}%
            </span>
          </div>
        )}
      </div>
      <div className="p-4 sm:p-5 flex-grow flex flex-col">
        <h3 className="text-base sm:text-lg font-semibold text-graphite leading-snug mb-2 sm:mb-3 line-clamp-2 min-h-[3rem] sm:min-h-[3.5rem]">
          {product.title}
        </h3>
        <div className="flex items-baseline gap-2 flex-wrap mt-auto">
          <p className="text-sm sm:text-base font-medium text-graphite/85">
            {price ? formatPrice(price.amount, price.currencyCode) : 'N/A'}
          </p>
          {hasSavings && (
            <p className="text-xs sm:text-sm text-graphite/40 line-through">
              {formatPrice(compareAtPrice.amount, compareAtPrice.currencyCode)}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
