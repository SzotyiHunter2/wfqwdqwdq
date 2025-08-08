
'use client';

import { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useMovies } from '@/context/movie-context';
import { MovieCard } from '@/components/movies/movie-card';
import { Input } from '@/components/ui/input';
import { SearchIcon } from 'lucide-react';

export default function SearchPage() {
  const { movies } = useMovies();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);

  const filteredMovies = useMemo(() => {
    if (!query) return [];
    
    const lowercasedQuery = query.toLowerCase();
    
    return movies.filter(movie => {
      const titleMatch = movie.title.toLowerCase().includes(lowercasedQuery);
      const descriptionMatch = movie.description.toLowerCase().includes(lowercasedQuery);
      const genreMatch = Array.isArray(movie.genres) && movie.genres.some(g => g.toLowerCase().includes(lowercasedQuery));
      return titleMatch || descriptionMatch || genreMatch;
    });
  }, [movies, query]);

  return (
    <div className="container mx-auto px-4 py-24 sm:py-32">
      <div className="relative mb-8 max-w-2xl mx-auto">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Keress filmre, sorozatra, műfajra..."
          className="w-full pl-10 text-lg py-6"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />
      </div>

      {query && (
        <div className="mb-8">
            <h1 className="text-2xl font-bold">
                Találatok a következőre: <span className="text-primary">&quot;{query}&quot;</span>
            </h1>
            <p className="text-muted-foreground">{filteredMovies.length} találat.</p>
        </div>
      )}

      {filteredMovies.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {filteredMovies.map(movie => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      ) : (
        query && (
            <div className="text-center py-16">
                <h2 className="text-2xl font-semibold">Nincsenek találatok.</h2>
                <p className="text-muted-foreground mt-2">Próbáljon más keresőszót megadni.</p>
            </div>
        )
      )}
    </div>
  );
}
