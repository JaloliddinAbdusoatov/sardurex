'use client';

import { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StarRatingInputProps {
  rating: number;
  onRatingChange: (newRating: number) => void;
  disabled?: boolean;
}

export function StarRatingInput({ rating, onRatingChange, disabled = false }: StarRatingInputProps) {
  const [hoverRating, setHoverRating] = useState(0);

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            'w-8 h-8 cursor-pointer transition-colors',
            (hoverRating || rating) >= star
              ? 'text-yellow-400 fill-yellow-400'
              : 'text-gray-300',
            disabled ? 'cursor-not-allowed opacity-70' : 'hover:text-yellow-300'
          )}
          onMouseEnter={() => !disabled && setHoverRating(star)}
          onMouseLeave={() => !disabled && setHoverRating(0)}
          onClick={() => !disabled && onRatingChange(star)}
        />
      ))}
    </div>
  );
}
