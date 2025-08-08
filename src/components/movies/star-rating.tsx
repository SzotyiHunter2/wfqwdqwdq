
'use client';
import { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMovies } from '@/context/movie-context';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';

interface StarRatingProps {
  userId: string;
  movieId: string;
  currentRating: number;
}

export function StarRating({ userId, movieId, currentRating }: StarRatingProps) {
  const [hoverRating, setHoverRating] = useState(0);
  const { rateMovie, hasUserRated, loading } = useMovies();
  const { user } = useAuth();
  const { toast } = useToast();

  const userHasRated = hasUserRated(movieId);

  const handleRate = (rating: number) => {
    if (!user) {
        toast({
            title: 'Bejelentkezés szükséges',
            description: 'A filmek értékeléséhez kérjük, jelentkezzen be.',
            variant: 'destructive',
        });
        return;
    }
    if (userHasRated) {
      toast({
        title: 'Már értékelted!',
        description: 'Egy filmet csak egyszer értékelhetsz.',
      });
      return;
    }
    rateMovie(user.username, movieId, rating);
  };
  
  const displayRating = userHasRated ? currentRating : (hoverRating || currentRating);


  return (
    <div className="flex items-center gap-2">
       <span className="text-xl font-semibold">{currentRating?.toFixed(1) || 'N/A'}</span>
        <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => handleRate(star)}
              onMouseEnter={() => !userHasRated && user && setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              aria-label={`Értékelés ${star} csillag`}
              disabled={userHasRated || loading}
              className={cn(
                "disabled:cursor-not-allowed",
                userHasRated && "disabled:opacity-100",
                !user && "cursor-pointer"
              )}
            >
              <Star
                  className={cn(
                  'w-6 h-6 transition-colors',
                  displayRating >= star
                      ? 'text-primary fill-current'
                      : 'text-gray-500'
                  )}
              />
            </button>
        ))}
        </div>
    </div>
  );
}
