'use client';

import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';

interface QuantityStepperProps {
  initialQuantity?: number;
  min?: number;
  max?: number;
  onChange?: (quantity: number) => void;
}

export function QuantityStepper({
  initialQuantity = 1,
  min = 1,
  max = 99,
  onChange
}: QuantityStepperProps) {
  const [quantity, setQuantity] = useState(initialQuantity);

  const handleDecrease = () => {
    if (quantity > min) {
      const newQuantity = quantity - 1;
      setQuantity(newQuantity);
      onChange?.(newQuantity);
    }
  };

  const handleIncrease = () => {
    if (quantity < max) {
      const newQuantity = quantity + 1;
      setQuantity(newQuantity);
      onChange?.(newQuantity);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;

    if (inputValue === '') {
      setQuantity(0);
      return;
    }

    const value = parseInt(inputValue);
    if (!isNaN(value) && value >= 0 && value <= max) {
      setQuantity(value);
      if (value >= min) {
        onChange?.(value);
      }
    }
  };

  const handleBlur = () => {
    if (quantity === 0 || quantity < min) {
      setQuantity(1);
      onChange?.(1);
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium text-graphite/[0.92] mb-3">
        Aantal
      </label>
      <div className="inline-flex items-center border-2 border-charcoal/[0.14] rounded-md bg-linen">
        <button
          onClick={handleDecrease}
          disabled={quantity <= min}
          className="p-3 text-graphite/[0.85] hover:bg-charcoal/[0.06] disabled:opacity-40 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-sage/30"
          aria-label="Verminder aantal"
        >
          <Minus className="w-4 h-4" />
        </button>

        <input
          type="number"
          value={quantity === 0 ? '' : quantity}
          onChange={handleInputChange}
          onBlur={handleBlur}
          min={0}
          max={max}
          className="w-16 text-center bg-transparent border-x-2 border-charcoal/[0.14] text-graphite/[0.92] font-medium focus:outline-none focus:ring-2 focus:ring-sage/30 focus:ring-inset"
        />

        <button
          onClick={handleIncrease}
          disabled={quantity >= max}
          className="p-3 text-graphite/[0.85] hover:bg-charcoal/[0.06] disabled:opacity-40 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-sage/30"
          aria-label="Verhoog aantal"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
