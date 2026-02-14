'use client';

import { StarRating } from './StarRating';
import { format } from 'date-fns';
import { useState, useEffect } from 'react';

interface Review {
  id: string;
  rating: number;
  title: string;
  body: string;
  reviewer: string;
  created_at: string;
  photos: string[];
}

interface ReviewsSectionProps {
  reviews: Review[];
}

export function ReviewsSection({ reviews }: ReviewsSectionProps) {
  const [expandedImage, setExpandedImage] = useState<string | null>(null);

  useEffect(() => {
    if (expandedImage) {
      document.body.style.overflow = 'hidden';
      const stickyCart = document.getElementById('sticky-add-to-cart');
      if (stickyCart) {
        stickyCart.style.display = 'none';
      }
    } else {
      document.body.style.overflow = '';
      const stickyCart = document.getElementById('sticky-add-to-cart');
      if (stickyCart) {
        stickyCart.style.display = '';
      }
    }

    return () => {
      document.body.style.overflow = '';
      const stickyCart = document.getElementById('sticky-add-to-cart');
      if (stickyCart) {
        stickyCart.style.display = '';
      }
    };
  }, [expandedImage]);

  if (reviews.length === 0) {
    return null;
  }

  const averageRating = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;

  return (
    <div id="reviews-section" className="border-t border-charcoal/[0.12] pt-8 mt-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-graphite mb-4">Klantbeoordelingen</h2>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <StarRating rating={averageRating} size="md" />
            <span className="text-lg font-semibold text-graphite">
              {averageRating.toFixed(1)}
            </span>
          </div>
          <span className="text-graphite/60">
            Gebaseerd op {reviews.length} {reviews.length === 1 ? 'beoordeling' : 'beoordelingen'}
          </span>
        </div>
      </div>

      <div className="space-y-6">
        {reviews.map((review, index) => (
          <div
            key={review.id}
            data-review
            className="border border-charcoal/[0.11] rounded-lg p-6 bg-white transition-colors duration-600"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <StarRating rating={review.rating} size="sm" />
                </div>
                {review.title && (
                  <h3 className="text-lg font-semibold text-graphite mb-2">
                    {review.title}
                  </h3>
                )}
              </div>
            </div>

            <p className="text-graphite/80 mb-4 leading-relaxed whitespace-pre-wrap">
              {review.body}
            </p>

            {review.photos && review.photos.length > 0 && (
              <div className="flex gap-2 mb-4 flex-wrap">
                {review.photos.map((photoUrl, index) => (
                  <img
                    key={index}
                    src={photoUrl}
                    alt={`Beoordelingsfoto ${index + 1}`}
                    className="w-20 h-20 object-cover rounded-lg border border-charcoal/[0.11] cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => setExpandedImage(photoUrl)}
                  />
                ))}
              </div>
            )}

            <div className="flex items-center gap-2 text-sm text-graphite/60">
              <span className="font-medium">{review.reviewer}</span>
              <span>•</span>
              <time dateTime={review.created_at}>
                {format(new Date(review.created_at), 'MMM d, yyyy')}
              </time>
            </div>
          </div>
        ))}
      </div>

      {expandedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md cursor-pointer"
          onClick={() => setExpandedImage(null)}
        >
          <button
            className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 rounded-full transition-colors text-white z-10"
            onClick={() => setExpandedImage(null)}
            aria-label="Sluit afbeelding"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
          <img
            src={expandedImage}
            alt="Uitvergrote beoordelingsfoto"
            className="max-w-full max-h-[90vh] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
