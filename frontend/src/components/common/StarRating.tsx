import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faStar, faStarHalfStroke } from "@fortawesome/free-solid-svg-icons";
import { faStar as faStarRegular } from "@fortawesome/free-regular-svg-icons";

export interface StarRatingProps {
  rating: number;
  reviewCount?: number;
  size?: "sm" | "md";
  className?: string;
}

const MAX_STARS = 5;

export function StarRating({
  rating,
  reviewCount,
  size = "sm",
  className = "",
}: StarRatingProps) {
  const safeRating = Number.isFinite(rating)
    ? Math.min(MAX_STARS, Math.max(0, rating))
    : 0;
  // Round to nearest 0.5 star step so decimals display full, half, or empty Font Awesome stars
  const roundedHalf = Math.round(safeRating * 2) / 2;
  const formattedRating = safeRating.toFixed(1);

  const starTextSize = size === "md" ? "text-sm" : "text-xs";
  const labelTextSize = size === "md" ? "text-sm" : "text-xs";
  const accessibleLabel =
    reviewCount !== undefined
      ? `Rated ${formattedRating} out of 5 based on ${reviewCount} reviews`
      : `Rated ${formattedRating} out of 5`;

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5 ${className}`.trim()}
      aria-label={accessibleLabel}
    >
      <span
        className={`inline-flex items-center gap-0.5 ${starTextSize}`}
        aria-hidden="true"
      >
        {Array.from({ length: MAX_STARS }, (_, index) => {
          const starNumber = index + 1;
          if (roundedHalf >= starNumber) {
            return (
              <FontAwesomeIcon
                key={starNumber}
                icon={faStar}
                className="text-amber-500 dark:text-amber-400"
              />
            );
          }
          if (roundedHalf >= starNumber - 0.5) {
            return (
              <FontAwesomeIcon
                key={starNumber}
                icon={faStarHalfStroke}
                className="text-amber-500 dark:text-amber-400"
              />
            );
          }
          return (
            <FontAwesomeIcon
              key={starNumber}
              icon={faStarRegular}
              className="text-amber-500/60 dark:text-amber-400/55"
            />
          );
        })}
      </span>

      <span className={`inline-flex items-center gap-1 ${labelTextSize}`}>
        <span className="font-medium text-primary">{formattedRating}/5</span>
        {reviewCount !== undefined && (
          <span className="text-secondary">
            ({reviewCount.toLocaleString("en-IN")})
          </span>
        )}
      </span>
    </div>
  );
}
