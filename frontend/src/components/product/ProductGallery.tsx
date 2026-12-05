import { useEffect, useState } from "react";
import {
  getPrimaryProductImage,
  handleProductImageError,
} from "../../utils/productImage";

export interface ProductGalleryProps {
  images: string[];
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    setSelectedIndex(0);
  }, [images]);

  const activeImage = images[selectedIndex] ?? getPrimaryProductImage(images);

  return (
    <div className="space-y-4">
      <div className="aspect-square w-full overflow-hidden rounded-xl border border-border bg-surface p-6">
        <img
          src={activeImage}
          alt={productName}
          onError={handleProductImageError}
          className="h-full w-full object-contain"
        />
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
          {images.map((imgUrl, index) => {
            const isSelected = index === selectedIndex;
            return (
              <button
                key={`${imgUrl}-${index}`}
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`View ${productName} image ${index + 1}`}
                aria-pressed={isSelected}
                className={[
                  "aspect-square overflow-hidden rounded-lg border bg-surface p-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                  isSelected
                    ? "border-brand ring-1 ring-brand"
                    : "border-border hover:border-secondary",
                ].join(" ")}
              >
                <img
                  src={imgUrl}
                  alt={`${productName} thumbnail ${index + 1}`}
                  onError={handleProductImageError}
                  className="h-full w-full object-contain"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
