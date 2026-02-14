import { formatPrice } from '@/lib/format';

interface ProductPriceProps {
  price: string;
  currencyCode: string;
  compareAtPrice?: string;
}

export function ProductPrice({ price, currencyCode, compareAtPrice }: ProductPriceProps) {
  const currentPrice = parseFloat(price);
  const comparePrice = compareAtPrice && compareAtPrice !== '0' ? parseFloat(compareAtPrice) : null;
  const savings = comparePrice && comparePrice > currentPrice ? ((comparePrice - currentPrice) / comparePrice) * 100 : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3 flex-wrap">
        <p className="text-3xl font-semibold text-graphite/[0.96]">
          {formatPrice(price, currencyCode)}
        </p>

        {comparePrice && comparePrice > currentPrice && (
          <>
            <p className="text-xl text-graphite/[0.58] line-through decoration-charcoal/30">
              {formatPrice(compareAtPrice!, currencyCode)}
            </p>

            {savings > 0 && (
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-sage text-sm font-medium text-graphite">
                Bespaar {Math.round(savings)}%
              </span>
            )}
          </>
        )}
      </div>
      <p className="text-sm text-graphite/[0.70]">
        Verzendkosten worden berekend bij afrekenen
      </p>
    </div>
  );
}
