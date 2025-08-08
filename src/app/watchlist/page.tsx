'use client';
import { useMovies } from '@/context/movie-context';
import { useAuth } from '@/hooks/use-auth';
import { MovieCard } from '@/components/movies/movie-card';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Bookmark } from 'lucide-react';

export default function WatchlistPage() {
  const { user, loading: authLoading } = useAuth();
  const { watchlist, loading: moviesLoading } = useMovies();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  if (authLoading || moviesLoading) {
    return (
      <div className="container mx-auto px-4 py-24 sm:py-32">
        <h1 className="text-4xl font-bold font-headline mb-8">Kedvenceim</h1>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="aspect-[10/14] bg-muted rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-24 sm:py-32">
      <h1 className="text-4xl font-bold font-headline mb-8">Kedvenceim</h1>
      {watchlist.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {watchlist.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border-2 border-dashed border-muted-foreground/30 rounded-lg">
          <Bookmark className="mx-auto h-12 w-12 text-muted-foreground" />
          <h2 className="mt-6 text-xl font-semibold">A kedvenceid listája üres</h2>
          <p className="mt-2 text-muted-foreground">
            Adj filmeket a kedvenceidhez a könyvjelző ikonnal, hogy később megnézhesd őket.
          </p>
        </div>
      )}
    </div>
  );
}
