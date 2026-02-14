interface ProductInfoProps {
  title: string;
  vendor?: string;
  productType?: string;
  tags?: string[];
}

export function ProductInfo({ title, productType, tags }: ProductInfoProps) {
  return (
    <div className="space-y-3">
      {productType && (
        <div className="text-sm text-graphite/60">
          <span>{productType}</span>
        </div>
      )}

      <h1 className="text-4xl font-semibold text-graphite/[0.96] leading-tight">
        {title}
      </h1>

      {tags && tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-1 bg-sage/[0.16] text-graphite/70 text-xs font-medium rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="border-b border-charcoal/[0.12]" />
    </div>
  );
}
