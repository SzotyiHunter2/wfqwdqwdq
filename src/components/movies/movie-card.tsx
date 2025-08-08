
'use client';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { type Movie } from '@/lib/types';
import { Star, Eye, Tv, Film, PlayCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { useMovies } from '@/context/movie-context';
import { useAuth } from '@/hooks/use-auth';
import { WatchlistButton } from './watchlist-button';
import type { MouseEvent, TouchEvent } from 'react';
import { useState } from 'react';
import { useTheme } from '@/context/theme-context';

interface MovieCardProps {
  movie: Movie;
  className?: string;
}

export function MovieCard({ movie, className }: MovieCardProps) {
  const { theme } = useTheme();
  const genres = Array.isArray(movie.genres) ? movie.genres : [String(movie.genres || '')];
  const { user } = useAuth();
  const { incrementViewCount } = useMovies();
  const router = useRouter();

  const [touchStart, setTouchStart] = useState(0);
  const touchThreshold = 10;

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    setTouchStart(e.targetTouches[0].clientY);
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const touchEnd = e.changedTouches[0].clientY;
    if (Math.abs(touchStart - touchEnd) < touchThreshold) {
      handleNavigation();
    }
  };
  
  const handleNavigation = () => {
    incrementViewCount(movie.id);
    router.push(`/movies/${movie.id}`);
  };


  return (
    <div 
        onClick={handleNavigation}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={cn(
          "group relative block aspect-[10/14] w-full bg-card text-card-foreground rounded-lg overflow-hidden border cursor-pointer transition-all duration-300",
          theme === 'christmas' && "shadow-[inset_0_0_0_1px_hsl(var(--accent)/0.7)] hover:shadow-[inset_0_0_0_2px_hsl(var(--accent))]",
          className
        )}
    >
        {movie.poster_url ? (
          <Image
            src={movie.poster_url}
            alt={movie.title}
            fill
            className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            data-ai-hint={`${genres.join(' ')} movie poster`}
          />
        ) : (
          <Skeleton className="absolute inset-0" />
        )}
                
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent"></div>
        
         <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center text-white">
           <PlayCircle className="w-16 h-16" />
        </div>
      
        <div className="absolute top-2 left-2 right-2 z-10 flex items-start justify-between">
            <div className="flex flex-col items-start gap-1">
                <Badge variant="secondary" className="flex items-center gap-1 text-[10px] py-0.5 px-1.5 sm:gap-1.5 sm:text-xs sm:px-2">
                    {movie.type === 'Sorozat' ? <Tv className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> : <Film className="w-2.5 h-2.5 sm:w-3 sm:h-3" />}
                    <span>{movie.type}</span>
                </Badge>
                <div className="hidden sm:block">
                   {user && <WatchlistButton movie={movie} size="icon" className="h-8 w-8" />}
                </div>
            </div>
             <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs hidden sm:inline-flex">{movie.age_rating}</Badge>
                <div className="sm:hidden">
                    {user && <WatchlistButton movie={movie} size="icon" className="h-8 w-8" />}
                </div>
            </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-2 sm:p-3 text-white">
            <h3 className="font-bold text-sm sm:text-base line-clamp-2">
                {movie.title}
            </h3>
            <div className="flex items-center justify-between text-xs text-white/80 mt-1">
                <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-primary" />
                    <span className="font-semibold">{movie.rating.toFixed(1)}</span>
                </div>
                <span className="font-semibold">{movie.year}</span>
            </div>
        </div>
    </div>
  );
}
