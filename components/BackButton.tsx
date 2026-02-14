'use client';

import { useRouter } from 'next/navigation';

export function BackButton() {
  const router = useRouter();

  return (
    <button
      onClick={() => router.back()}
      className="text-graphite/70 hover:text-graphite font-medium transition-colors"
    >
      ← Ga terug
    </button>
  );
}
