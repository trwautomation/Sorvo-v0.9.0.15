'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

interface ProductImage {
  url: string;
  altText: string | null;
}

interface ProductGalleryProps {
  images: ProductImage[];
  productTitle: string;
  selectedIndex?: number;
  onImageSelect?: (index: number) => void;
}

export function ProductGallery({
  images,
  productTitle,
  selectedIndex: externalSelectedIndex,
  onImageSelect,
}: ProductGalleryProps) {
  const [internalSelectedIndex, setInternalSelectedIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const touchStartX = useRef<number>(0);
  const touchStartY = useRef<number>(0);
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const selectedIndex = externalSelectedIndex !== undefined ? externalSelectedIndex : internalSelectedIndex;

  useEffect(() => {
    if (isModalOpen) {
      const modalElement = modalRef.current;
      if (modalElement) {
        const focusableElements = modalElement.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const firstFocusable = focusableElements[0] as HTMLElement;
        const lastFocusable = focusableElements[focusableElements.length - 1] as HTMLElement;

        firstFocusable?.focus();

        const handleTabKey = (e: KeyboardEvent) => {
          if (e.key !== 'Tab') return;

          if (e.shiftKey) {
            if (document.activeElement === firstFocusable) {
              lastFocusable?.focus();
              e.preventDefault();
            }
          } else {
            if (document.activeElement === lastFocusable) {
              firstFocusable?.focus();
              e.preventDefault();
            }
          }
        };

        const handleEscapeKey = (e: KeyboardEvent) => {
          if (e.key === 'Escape') {
            setIsModalOpen(false);
          }
        };

        document.addEventListener('keydown', handleTabKey);
        document.addEventListener('keydown', handleEscapeKey);

        return () => {
          document.removeEventListener('keydown', handleTabKey);
          document.removeEventListener('keydown', handleEscapeKey);
          triggerRef.current?.focus();
        };
      }
    }
  }, [isModalOpen]);

  const updateSelectedIndex = (index: number) => {
    if (onImageSelect) {
      onImageSelect(index);
    } else {
      setInternalSelectedIndex(index);
    }
  };

  useEffect(() => {
    if (externalSelectedIndex !== undefined) {
      setInternalSelectedIndex(externalSelectedIndex);
    }
  }, [externalSelectedIndex]);

  const handlePrevious = () => {
    const newIndex = selectedIndex === 0 ? images.length - 1 : selectedIndex - 1;
    updateSelectedIndex(newIndex);
  };

  const handleNext = () => {
    const newIndex = selectedIndex === images.length - 1 ? 0 : selectedIndex + 1;
    updateSelectedIndex(newIndex);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartX.current || !touchStartY.current) return;

    const deltaX = Math.abs(e.touches[0].clientX - touchStartX.current);
    const deltaY = Math.abs(e.touches[0].clientY - touchStartY.current);

    if (deltaX > deltaY && deltaX > 10) {
      e.preventDefault();
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartX.current || !touchStartY.current) return;

    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    const deltaX = touchStartX.current - touchEndX;
    const deltaY = Math.abs(touchStartY.current - touchEndY);

    if (Math.abs(deltaX) > 50 && deltaY < 50) {
      if (deltaX > 0) {
        handleNext();
      } else {
        handlePrevious();
      }
    }

    touchStartX.current = 0;
    touchStartY.current = 0;
  };

  if (images.length === 0) {
    return (
      <div className="aspect-square relative bg-linen rounded-lg overflow-hidden border border-charcoal/[0.12] flex items-center justify-center">
        <p className="text-graphite/40">No image available</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        <div
          className="aspect-square relative bg-linen rounded-lg overflow-hidden border border-charcoal/[0.12] touch-pan-y"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <button
            ref={triggerRef}
            onClick={() => setIsModalOpen(true)}
            className="absolute inset-0 z-10 cursor-pointer"
            aria-label="View full size image"
          />
          <Image
            src={images[selectedIndex].url}
            alt={images[selectedIndex].altText || productTitle}
            fill
            className="object-cover"
            priority
          />
          {images.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrevious();
                }}
                className="hidden sm:block absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/90 hover:bg-white rounded-full p-2 shadow-lg transition-all"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-5 h-5 text-graphite" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                className="hidden sm:block absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/90 hover:bg-white rounded-full p-2 shadow-lg transition-all"
                aria-label="Next image"
              >
                <ChevronRight className="w-5 h-5 text-graphite" />
              </button>
            </>
          )}
        </div>

        {images.length > 1 && (
          <div className="flex overflow-x-auto scrollbar-hide gap-3">
            {images.map((image, index) => (
              <button
                key={index}
                onClick={() => updateSelectedIndex(index)}
                className={`flex-none w-20 h-20 relative bg-linen rounded-md overflow-hidden border-2 transition-all duration-200 ${
                  selectedIndex === index
                    ? 'border-charcoal/[0.32]'
                    : 'border-charcoal/[0.12]'
                }`}
              >
                <Image
                  src={image.url}
                  alt={image.altText || `${productTitle} thumbnail ${index + 1}`}
                  fill
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-black/30"
          onClick={() => setIsModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Product image gallery"
        >
          <div
            ref={modalRef}
            className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[85vh] flex flex-col p-4 sm:p-6 overflow-y-auto relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-3 right-3 sm:top-4 sm:right-4 z-30 bg-white/90 hover:bg-white rounded-full p-2 shadow-lg transition-all"
              aria-label="Close modal"
            >
              <X className="w-5 h-5 text-graphite" />
            </button>

            <div
              ref={imageContainerRef}
              className="relative aspect-square bg-linen rounded-lg overflow-hidden touch-pan-y"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <Image
                src={images[selectedIndex].url}
                alt={images[selectedIndex].altText || productTitle}
                fill
                className="object-contain"
                priority
              />
              {images.length > 1 && (
                <>
                  <button
                    onClick={handlePrevious}
                    className="hidden sm:block absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-2 shadow-lg transition-all"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-5 h-5 text-graphite" />
                  </button>
                  <button
                    onClick={handleNext}
                    className="hidden sm:block absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-2 shadow-lg transition-all"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-5 h-5 text-graphite" />
                  </button>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex overflow-x-auto scrollbar-hide gap-2 sm:gap-3 mt-4">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => updateSelectedIndex(index)}
                    className={`flex-none w-16 h-16 sm:w-20 sm:h-20 relative bg-linen rounded-md overflow-hidden border-2 transition-all ${
                      selectedIndex === index
                        ? 'border-charcoal/[0.32]'
                        : 'border-charcoal/[0.12]'
                    }`}
                  >
                    <Image
                      src={image.url}
                      alt={image.altText || `${productTitle} thumbnail ${index + 1}`}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
