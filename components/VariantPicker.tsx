'use client';

import { useState } from 'react';

interface VariantOption {
  name: string;
  values: string[];
}

interface VariantPickerProps {
  options: VariantOption[];
  onVariantChange?: (selections: Record<string, string>) => void;
}

export function VariantPicker({ options, onVariantChange }: VariantPickerProps) {
  const [selections, setSelections] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    options.forEach(option => {
      if (option.values.length > 0) {
        initial[option.name] = option.values[0];
      }
    });
    return initial;
  });

  const handleSelect = (optionName: string, value: string) => {
    const newSelections = { ...selections, [optionName]: value };
    setSelections(newSelections);
    onVariantChange?.(newSelections);
  };

  if (options.length === 0) return null;

  return (
    <div className="space-y-5">
      {options.map((option) => (
        <div key={option.name}>
          <label className="block text-sm font-medium text-graphite/[0.92] mb-3">
            {option.name}
          </label>
          <div className="flex flex-wrap gap-2">
            {option.values.map((value) => {
              const isSelected = selections[option.name] === value;
              return (
                <button
                  key={value}
                  onClick={() => handleSelect(option.name, value)}
                  className={`px-4 py-2.5 rounded-md text-sm font-medium transition-all duration-200 ${
                    isSelected
                      ? 'bg-linen border-2 border-charcoal/[0.34] shadow-[inset_0_0_0_1px_rgba(195,208,194,0.38)] text-graphite/[0.96]'
                      : 'bg-linen border-2 border-charcoal/[0.14] text-graphite/[0.85] hover:border-charcoal/[0.24]'
                  } focus:outline-none focus:ring-2 focus:ring-sage/30 focus:ring-offset-2`}
                >
                  {value}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
