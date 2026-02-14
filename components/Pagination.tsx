'use client';

import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  collection?: string;
}

export function Pagination({ currentPage, totalPages, collection }: PaginationProps) {
  if (totalPages <= 1) return null;

  const getPageUrl = (page: number) => {
    const params = new URLSearchParams();
    if (collection) {
      params.set('collectie', collection);
    }
    if (page > 1) {
      params.set('page', page.toString());
    }
    const query = params.toString();
    return `/producten${query ? `?${query}` : ''}`;
  };

  const renderPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);

    if (endPage - startPage < maxVisible - 1) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    if (startPage > 1) {
      pages.push(
        <Link
          key={1}
          href={getPageUrl(1)}
          className="px-4 py-2 border border-charcoal/[0.2] rounded-md text-graphite hover:bg-charcoal/5 transition-colors"
        >
          1
        </Link>
      );
      if (startPage > 2) {
        pages.push(
          <span key="start-ellipsis" className="px-2 text-graphite/50">
            ...
          </span>
        );
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <Link
          key={i}
          href={getPageUrl(i)}
          className={`px-4 py-2 border rounded-md transition-colors ${
            i === currentPage
              ? 'bg-charcoal text-linen border-charcoal'
              : 'border-charcoal/[0.2] text-graphite hover:bg-charcoal/5'
          }`}
          aria-current={i === currentPage ? 'page' : undefined}
        >
          {i}
        </Link>
      );
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pages.push(
          <span key="end-ellipsis" className="px-2 text-graphite/50">
            ...
          </span>
        );
      }
      pages.push(
        <Link
          key={totalPages}
          href={getPageUrl(totalPages)}
          className="px-4 py-2 border border-charcoal/[0.2] rounded-md text-graphite hover:bg-charcoal/5 transition-colors"
        >
          {totalPages}
        </Link>
      );
    }

    return pages;
  };

  return (
    <nav className="flex items-center justify-center gap-2 mt-12" aria-label="Paginering">
      <Link
        href={getPageUrl(currentPage - 1)}
        className={`flex items-center gap-1 px-4 py-2 border border-charcoal/[0.2] rounded-md transition-colors ${
          currentPage === 1
            ? 'text-graphite/40 pointer-events-none'
            : 'text-graphite hover:bg-charcoal/5'
        }`}
        aria-disabled={currentPage === 1}
        aria-label="Vorige pagina"
      >
        <ChevronLeft className="w-4 h-4" />
        Vorige
      </Link>

      <div className="hidden sm:flex items-center gap-2">
        {renderPageNumbers()}
      </div>

      <div className="flex sm:hidden items-center gap-2 text-sm text-graphite">
        Pagina {currentPage} van {totalPages}
      </div>

      <Link
        href={getPageUrl(currentPage + 1)}
        className={`flex items-center gap-1 px-4 py-2 border border-charcoal/[0.2] rounded-md transition-colors ${
          currentPage === totalPages
            ? 'text-graphite/40 pointer-events-none'
            : 'text-graphite hover:bg-charcoal/5'
        }`}
        aria-disabled={currentPage === totalPages}
        aria-label="Volgende pagina"
      >
        Volgende
        <ChevronRight className="w-4 h-4" />
      </Link>
    </nav>
  );
}
