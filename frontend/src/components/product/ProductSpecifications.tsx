// Key-value specification table rendered on the Product Details page when specs exist.
export interface ProductSpecificationsProps {
  specifications: Record<string, string>;
}

export function ProductSpecifications({
  specifications,
}: ProductSpecificationsProps) {
  const entries = Object.entries(specifications);

  if (entries.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="specifications-heading"
      className="mt-8 border-t border-border pt-8"
    >
      <h2
        id="specifications-heading"
        className="font-heading text-xl font-bold tracking-tight text-primary sm:text-2xl"
      >
        Product Specifications
      </h2>

      <dl className="mt-6 divide-y divide-border rounded-xl border border-border bg-surface">
        {entries.map(([key, value]) => (
          <div
            key={key}
            className="grid grid-cols-1 gap-1 px-5 py-4 sm:grid-cols-3 sm:gap-4"
          >
            <dt className="text-sm font-medium text-secondary">{key}</dt>
            <dd className="text-sm font-medium text-primary sm:col-span-2">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
