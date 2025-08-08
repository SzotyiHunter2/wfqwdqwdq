
'use client';
import { useMovies } from '@/context/movie-context';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Bookmark } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import type { Movie } from '@/lib/types';
import type { MouseEvent, TouchEvent } from 'react';
import { useState } from 'react';

interface WatchlistButtonProps {
  movie: Movie;
  className?: string;
  size?: 'default' | 'sm' | 'lg' | 'icon';
  children?: React.ReactNode;
}

export function WatchlistButton({ movie, className, size = 'icon', children }: WatchlistButtonProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const { watchlist, addToWatchlist, removeFromWatchlist } = useMovies();
  const [touchStart, setTouchStart] = useState({ x: 0, y: 0 });
  const touchThreshold = 10;

  const isInWatchlist = user ? watchlist.some((item) => item.id === movie.id) : false;

  const performToggle = () => {
     if (!user) {
        toast({
            title: 'Bejelentkezés szükséges',
            description: 'A kedvencekhez adáshoz kérjük, jelentkezzen be.',
            variant: 'destructive',
        });
        return;
     }

     if (isInWatchlist) {
      removeFromWatchlist(movie.id);
    } else {
      addToWatchlist(movie);
    }
  }

  const handleToggleWatchlist = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation(); 
    e.preventDefault();
    performToggle();
  };

  const handleTouchStart = (e: TouchEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setTouchStart({ x: e.targetTouches[0].clientX, y: e.targetTouches[0].clientY });
  };

  const handleTouchEnd = (e: TouchEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();
    const touchEnd = { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
    const diffX = Math.abs(touchStart.x - touchEnd.x);
    const diffY = Math.abs(touchStart.y - touchEnd.y);
    
    if (diffX < touchThreshold && diffY < touchThreshold) {
      performToggle();
    }
  };
  
  if (!user) {
    return null;
  }

  return (
    <Button
      variant="outline"
      size={size}
      onClick={handleToggleWatchlist}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={cn("bg-black/20 border-white/50 text-white hover:bg-white/20", className)}
      aria-label={isInWatchlist ? 'Eltávolítás a kedvencekből' : 'Hozzáadás a kedvencekhez'}
    >
       <Bookmark
          className={cn('h-5 w-5', { 'mr-2': !!children, 'fill-current text-primary': isInWatchlist })}
        />
      {children}
    </Button>
  );
}
