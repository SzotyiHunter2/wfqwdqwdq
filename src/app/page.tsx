
'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useMovies } from '@/context/movie-context';
import { MovieCarousel } from '@/components/movies/movie-carousel';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PlayCircle, Info, Volume2, VolumeX } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { genres as allGenresList } from '@/lib/types';
import { useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { WatchlistButton } from '@/components/movies/watchlist-button';

export default function Home() {
  const { movies, recommendedMovies, weeklyTopMovies, loading } = useMovies();
  const { user } = useAuth();
  
  const heroMovie = movies.find(m => m.is_featured);

  const [isMobile, setIsMobile] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  const newMovies = [...movies].sort((a, b) => {
    // Assuming IDs are numeric strings for sorting; adjust if not.
    const idA = parseInt(a.id, 10);
    const idB = parseInt(b.id, 10);
    if (isNaN(idA) || isNaN(idB)) {
      return b.id.localeCompare(a.id);
    }
    return idB - idA;
  });
  const trendingMovies = [...movies].sort((a, b) => b.views - a.views);
  const topRatedMovies = [...movies].sort((a, b) => b.rating - a.rating);

  if (loading) {
    return (
       <div className="flex-grow">
          <div className="space-y-16 pb-16">
              <div className="relative h-[56.25vw] min-h-[400px] max-h-[800px] w-screen left-1/2 right-1/2 -ml-[50vw] -mr-[50vw]">
                <Skeleton className="absolute inset-0" />
                <div className="relative z-10 h-full flex flex-col justify-end container">
                   <div className="pb-16 sm:pb-24 max-w-lg space-y-4">
                       <Skeleton className="h-14 w-3/4" />
                       <div className="flex flex-wrap items-center gap-2">
                           <Skeleton className="h-6 w-20" />
                           <Skeleton className="h-6 w-20" />
                       </div>
                       <Skeleton className="h-20 w-full" />
                       <div className="flex gap-4">
                           <Skeleton className="h-12 w-36" />
                           <Skeleton className="h-12 w-36" />
                       </div>
                   </div>
                </div>
              </div>
              <div className="container space-y-12">
                 <Skeleton className="h-8 w-48 mb-4" />
                 <div className="flex gap-4">
                    <Skeleton className="h-64 w-48" />
                    <Skeleton className="h-64 w-48" />
                    <Skeleton className="h-64 w-48" />
                    <Skeleton className="h-64 w-48" />
                 </div>
              </div>
          </div>
       </div>
    )
  }

  if (!heroMovie) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Nincs kiemelt film beállítva.</h1>
          { user && ( // Simplified check, ideally check for admin role
            <>
              <p className="text-muted-foreground mb-4">Adminisztrátorként válasszon ki egy kiemelt filmet.</p>
              <Button asChild>
                <Link href="/add">Film hozzáadása</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    );
  }
  
  const videoUrl = heroMovie.trailer_url;

  return (
    <div className="flex-grow">
      <div className="space-y-16 pb-16">
        <div className="relative h-[56.25vw] min-h-[400px] max-h-[800px] w-screen left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] mt-24 sm:mt-0">
          {videoUrl && !isMobile ? (
            <video
              key={videoUrl}
              src={videoUrl}
              loop
              autoPlay
              muted={isMuted}
              playsInline
              className="absolute inset-0 w-full h-full object-cover"
              data-ai-hint="movie hero trailer"
            />
          ) : heroMovie.hero_url && (
            <Image
              src={heroMovie.hero_url}
              alt={heroMovie.title}
              fill
              priority
              className="object-cover object-top"
              data-ai-hint="movie hero background"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-transparent to-black/50" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-transparent" />
          <div className="relative z-10 h-full flex flex-col justify-end container pt-20 sm:pt-0">
              <div className="pb-16 sm:pb-24 max-w-lg space-y-4">
                  <h1 className="text-3xl md:text-6xl font-bold text-white drop-shadow-lg font-headline">
                      {heroMovie.title}
                  </h1>
                  <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className="text-white border-white/50 bg-black/20 backdrop-blur-sm">{heroMovie.age_rating}</Badge>
                      <Badge variant="outline" className="text-white border-white/50 bg-black/20 backdrop-blur-sm">{heroMovie.year}</Badge>
                      <Badge variant="outline" className="text-white border-white/50 bg-black/20 backdrop-blur-sm">{heroMovie.duration}</Badge>
                      <Badge variant="secondary">{heroMovie.quality}</Badge>
                  </div>
                  <p className="text-gray-200 drop-shadow-md line-clamp-3">
                      {heroMovie.description}
                  </p>
                  <div className="flex flex-wrap gap-4 items-center">
                      <Link href={`/movies/${heroMovie.id}`}>
                        <Button size="lg">
                              <PlayCircle className="mr-2 h-6 w-6" />
                              Lejátszás
                        </Button>
                      </Link>
                      <Button asChild size="lg" variant="secondary" className="bg-white/20 hover:bg-white/30 text-white">
                        <Link href={`/movies/${heroMovie.id}`}>
                              <Info className="mr-2 h-6 w-6" />
                              Bővebb infó
                        </Link>
                      </Button>
                       {user && <WatchlistButton movie={heroMovie} size="icon" className="h-11 w-11 flex items-center justify-center rounded-md border-2 border-white text-white hover:bg-white/20 transition-colors p-2" />}
                        {videoUrl && !isMobile && (
                          <button
                              onClick={() => setIsMuted(!isMuted)}
                              className="h-11 w-11 flex items-center justify-center rounded-md border-2 border-white text-white hover:bg-white/20 transition-colors p-2"
                          >
                              {isMuted ? <VolumeX /> : <Volume2 />}
                              <span className="sr-only">Némítás váltása</span>
                          </button>
                      )}
                  </div>
              </div>
          </div>
        </div>

        <div className="space-y-12">
            <div className="w-full">
              <div className="container px-0">
                {newMovies.length > 0 && <MovieCarousel title="Új a kínálatban" movies={newMovies} />}
              </div>
            </div>
             {weeklyTopMovies.length > 0 && (
                <div className="w-full">
                    <div className="container px-0">
                        <MovieCarousel title="Heti legnézettebb" movies={weeklyTopMovies} />
                    </div>
                </div>
            )}
            {user && recommendedMovies.length > 0 && (
                <div className="w-full">
                    <div className="container px-0">
                        <MovieCarousel title="Hasonló a kedvenceidhez" movies={recommendedMovies} />
                    </div>
                </div>
            )}
            <div className="w-full">
              <div className="container px-0">
                {trendingMovies.length > 0 && <MovieCarousel title="Népszerű" movies={trendingMovies} />}
              </div>
            </div>
            <div className="w-full">
              <div className="container px-0">
                {topRatedMovies.length > 0 && <MovieCarousel title="Legjobbra értékelt" movies={topRatedMovies} />}
              </div>
            </div>
            {allGenresList.map(genre => {
                const genreMovies = movies.filter(m => Array.isArray(m.genres) && m.genres.includes(genre));
                if (genreMovies.length === 0) return null;
                return (
                    <div key={genre} className="w-full">
                        <div className="container px-0">
                           <MovieCarousel title={genre} movies={genreMovies} />
                        </div>
                    </div>
                )
            })}
        </div>
      </div>
    </div>
  );
}
