'use client';

import { useState, useMemo } from 'react';

interface ProductTabsProps {
  description: string;
  descriptionHtml?: string;
  specifications?: string;
  materials?: string;
  careInstructions?: string;
}

function stripImagesFromHtml(html: string): string {
  if (typeof window === 'undefined') {
    return html.replace(/<img[^>]*>/gi, '');
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const images = doc.querySelectorAll('img');
  images.forEach(img => img.remove());
  return doc.body.innerHTML;
}

export function ProductTabs({
  description,
  descriptionHtml,
  specifications,
  materials,
  careInstructions
}: ProductTabsProps) {
  const cleanDescriptionHtml = useMemo(() => {
    return descriptionHtml ? stripImagesFromHtml(descriptionHtml) : description;
  }, [descriptionHtml, description]);

  const tabs = [
    { id: 'description', label: 'Beschrijving', content: cleanDescriptionHtml },
    specifications && { id: 'specifications', label: 'Specificaties', content: specifications },
    materials && { id: 'materials', label: 'Materialen', content: materials },
    careInstructions && { id: 'care', label: 'Onderhoudsinstructies', content: careInstructions },
  ].filter(Boolean) as Array<{ id: string; label: string; content: string }>;

  const [activeTab, setActiveTab] = useState(tabs[0]?.id || 'description');

  if (tabs.length === 0) return null;

  return (
    <div className="border-t border-charcoal/[0.12] pt-8">
      <div className="border-b border-charcoal/[0.12] mb-6">
        <div className="flex gap-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 text-base font-medium relative transition-colors ${
                activeTab === tab.id
                  ? 'text-graphite/[0.96]'
                  : 'text-graphite/[0.56] hover:text-graphite/[0.76]'
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-sage/[0.50]" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div>
        {tabs.map((tab) => (
          <div
            key={tab.id}
            className={activeTab === tab.id ? 'block' : 'hidden'}
          >
            {tab.id === 'description' && descriptionHtml ? (
              <div
                className="product-description"
                dangerouslySetInnerHTML={{ __html: tab.content }}
              />
            ) : (
              <div className="text-graphite/90 leading-relaxed whitespace-pre-wrap">
                {tab.content}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
