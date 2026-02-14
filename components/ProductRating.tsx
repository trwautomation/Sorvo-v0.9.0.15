'use client';

import { StarRating } from './StarRating';

interface ProductRatingProps {
  averageRating: number;
  reviewCount: number;
}

export function ProductRating({ averageRating, reviewCount }: ProductRatingProps) {
  if (reviewCount === 0) {
    return null;
  }

  const scrollToReviews = () => {
    const reviewsSection = document.getElementById('reviews-section');
    if (reviewsSection) {
      reviewsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

      setTimeout(() => {
        const firstReview = reviewsSection.querySelector('[data-review]');
        if (firstReview) {
          firstReview.classList.add('review-highlight');
          setTimeout(() => {
            firstReview.classList.remove('review-highlight');
          }, 600);
        }
      }, 500);
    }
  };

  return (
    <button
      onClick={scrollToReviews}
      className="flex items-center gap-3 py-2 text-left hover:opacity-80 transition-opacity"
    >
      <div className="flex items-center gap-2">
        <StarRating rating={averageRating} size="sm" />
        <span className="text-sm font-semibold text-graphite">
          {averageRating.toFixed(1)}
        </span>
      </div>
      <span className="text-sm text-graphite/60 underline decoration-dotted underline-offset-2">
        Gebaseerd op {reviewCount} {reviewCount === 1 ? 'beoordeling' : 'beoordelingen'}
      </span>
    </button>
  );
}
