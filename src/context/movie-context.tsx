'use client';
import { createContext, useContext, useState, type ReactNode, useCallback, useEffect, useMemo } from 'react';
import type { Movie, MovieData, Episode } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';

interface ViewHistoryItem {
  movieId: string;
  episodeId: string;
  watchedAt: string; // ISO 8601 string
}

interface MovieContextType {
  movies: Movie[];
  watchlist: Movie[];
  recommendedMovies: Movie[];
  weeklyTopMovies: Movie[];
  viewHistory: ViewHistoryItem[];
  loading: boolean;
  getMovieById: (id: string) => Movie | undefined;
  addMovie: (movie: MovieData) => Promise<void>;
  updateMovie: (id: string, movieData: Partial<MovieData>) => Promise<void>;
  deleteMovie: (id: string) => Promise<void>;
  rateMovie: (userId: string, movieId: string, rating: number) => Promise<void>;
  incrementViewCount: (movieId: string) => Promise<void>;
  hasUserRated: (movieId: string) => boolean;
  getNextEpisode: (movieId: string, currentEpisodeId: string) => { movie: Movie, episode: Episode, seasonNumber: number } | null;
  addToWatchlist: (movie: Movie) => void;
  removeFromWatchlist: (movieId: string) => void;
  trackEpisodeView: (movieId: string, episodeId: string) => void;
  isEpisodeViewed: (episodeId: string) => boolean;
}

const MovieContext = createContext<MovieContextType | undefined>(undefined);

export function MovieProvider({ children }: { children: ReactNode }) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [watchlist, setWatchlist] = useState<Movie[]>([]);
  const [viewHistory, setViewHistory] = useState<ViewHistoryItem[]>([]);
  const [userRatings, setUserRatings] = useState<Record<string, boolean>>({});

  const fetchMovies = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/movies.json', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error('A filmek betöltése sikertelen.');
      }
      const data = await res.json();
      setMovies(data);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Ismeretlen hiba történt.';
      toast({ title: 'Hiba a filmek betöltésekor', description: message, variant: 'destructive' });
      setMovies([]);
    }
    setLoading(false);
  }, [toast]);
  
  const loadUserListsFromLocalStorage = useCallback(() => {
    if (!user) {
      setWatchlist([]);
      setViewHistory([]);
      setUserRatings({});
      return;
    }
    try {
      const localWatchlist = JSON.parse(localStorage.getItem(`${user.username}_watchlist`) || '[]');
      const localHistory = JSON.parse(localStorage.getItem(`${user.username}_history`) || '[]');
      const localRatings = JSON.parse(localStorage.getItem(`${user.username}_ratings`) || '{}');
      
      setWatchlist(localWatchlist);
      setViewHistory(localHistory);
      setUserRatings(localRatings);
    } catch (error) {
       console.error("Failed to load user data from localStorage", error);
    }
  }, [user]);

  useEffect(() => {
    fetchMovies();
  }, [fetchMovies]);

  useEffect(() => {
    loadUserListsFromLocalStorage();
  }, [user, loadUserListsFromLocalStorage]);
  

  const recommendedMovies = useMemo(() => {
      if (!user || watchlist.length === 0) {
          return [];
      }
      const watchlistGenres = new Set(watchlist.flatMap(movie => movie.genres || []));
      const watchedMovieIds = new Set(viewHistory.map(item => item.movieId));
      const watchlistMovieIds = new Set(watchlist.map(movie => movie.id));

      return movies
          .filter(movie => 
              !watchedMovieIds.has(movie.id) && 
              !watchlistMovieIds.has(movie.id) &&
              movie.genres?.some(genre => watchlistGenres.has(genre))
          )
          .sort((a, b) => b.rating - a.rating)
          .slice(0, 10);
  }, [movies, watchlist, viewHistory, user]);

  const weeklyTopMovies = useMemo(() => {
     return [...movies]
      .sort((a, b) => b.views - a.views)
      .slice(0, 10);
  }, [movies]);

  const getMovieById = useCallback((id: string) => {
    return movies.find(movie => movie.id === id);
  }, [movies]);
  
  const addMovie = async (newMovieData: MovieData) => {
    try {
        const response = await fetch('/api/movies', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newMovieData),
        });
        if (!response.ok) throw new Error('A film hozzáadása sikertelen.');
        await fetchMovies(); // Refresh list
        toast({ title: 'Siker!', description: 'Film sikeresen hozzáadva.' });
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Ismeretlen hiba.';
        toast({ title: 'Hiba', description: message, variant: 'destructive' });
    }
  };

  const updateMovie = async (id: string, movieData: Partial<MovieData>) => {
     try {
        const response = await fetch('/api/movies', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, ...movieData }),
        });
        if (!response.ok) throw new Error('A film frissítése sikertelen.');
        await fetchMovies(); // Refresh list
        toast({ title: 'Siker!', description: 'Film sikeresen frissítve.' });
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Ismeretlen hiba.';
        toast({ title: 'Hiba', description: message, variant: 'destructive' });
    }
  };

  const deleteMovie = async (id: string) => {
    try {
        const response = await fetch('/api/movies', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id }),
        });
        if (!response.ok) throw new Error('A film törlése sikertelen.');
        await fetchMovies(); // Refresh list
        toast({ title: 'Siker!', description: 'Film sikeresen törölve.' });
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Ismeretlen hiba.';
        toast({ title: 'Hiba', description: message, variant: 'destructive' });
    }
  };

  const hasUserRated = useCallback((movieId: string) => {
    if (!user) return false;
    return !!userRatings[movieId];
  }, [user, userRatings]);

  const rateMovie = async (userId: string, movieId: string, rating: number) => {
    if (!user) return;
    toast({ title: 'Értékelés elmentve!', description: `Köszönjük az értékelést!` });
    const newRatings = { ...userRatings, [movieId]: true };
    setUserRatings(newRatings);
    localStorage.setItem(`${user.username}_ratings`, JSON.stringify(newRatings));
    // In a real app, we would also update the movie's average rating. This is simplified.
  };

  const incrementViewCount = async (movieId: string) => {
    const movie = getMovieById(movieId);
    if (!movie) return;

    const newViews = (movie.views || 0) + 1;

    try {
      const response = await fetch('/api/movies', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: movieId, views: newViews }),
      });
      if (!response.ok) throw new Error('A megtekintés növelése sikertelen.');
      // Optimistic UI update can be tricky, so we refetch for consistency
      await fetchMovies();
    } catch (error) {
      console.error('Hiba a megtekintések növelésekor:', error);
    }
  };
  
  const getNextEpisode = useCallback((movieId: string, currentEpisodeId: string): { movie: Movie, episode: Episode, seasonNumber: number } | null => {
    const movie = movies.find(m => m.id === movieId);
    if (!movie || !movie.episodes) return null;
    
    const sortedEpisodes = [...movie.episodes].sort((a,b) => a.season - b.season || a.episode_number - b.episode_number);
    const currentIndex = sortedEpisodes.findIndex(ep => ep.id === currentEpisodeId);
    
    if (currentIndex !== -1 && currentIndex < sortedEpisodes.length - 1) {
        const nextEpisode = sortedEpisodes[currentIndex + 1];
        return { movie, episode: nextEpisode, seasonNumber: nextEpisode.season };
    }
    
    return null;
  }, [movies]);

  const addToWatchlist = useCallback((movie: Movie) => {
    if (!user) return;
    const newWatchlist = [...watchlist, movie];
    setWatchlist(newWatchlist);
    localStorage.setItem(`${user.username}_watchlist`, JSON.stringify(newWatchlist));
    toast({ title: 'Hozzáadva a kedvencekhez', description: `A(z) "${movie.title}" film felkerült a kedvenceid listájára.` });
  }, [user, watchlist, toast]);

  const removeFromWatchlist = useCallback((movieId: string) => {
    if (!user) return;
    const movie = getMovieById(movieId);
    const newWatchlist = watchlist.filter(m => m.id !== movieId);
    setWatchlist(newWatchlist);
    localStorage.setItem(`${user.username}_watchlist`, JSON.stringify(newWatchlist));
    toast({ title: 'Eltávolítva a kedvencekből', description: `A(z) "${movie?.title}" film lekerült a kedvenceid listájáról.` });
  }, [user, watchlist, toast, getMovieById]);
  
  const trackEpisodeView = useCallback((movieId: string, episodeId: string) => {
    if (!user) return;

    // Check if the episode is already in history
    const isAlreadyViewed = viewHistory.some(item => item.episodeId === episodeId);
    if (isAlreadyViewed) {
      return; // Do not add again if it's already in history
    }

    const newHistoryEntry: ViewHistoryItem = {
      movieId: movieId,
      episodeId: episodeId,
      watchedAt: new Date().toISOString()
    };
    
    const newHistory = [newHistoryEntry, ...viewHistory];
    setViewHistory(newHistory);
    localStorage.setItem(`${user.username}_history`, JSON.stringify(newHistory));
  }, [user, viewHistory]);

  const isEpisodeViewed = useCallback((episodeId: string) => {
    if (!user) return false;
    return viewHistory.some(item => item.episodeId === episodeId);
  }, [user, viewHistory]);
  
  const value = {
      movies,
      watchlist,
      recommendedMovies,
      weeklyTopMovies,
      viewHistory,
      loading,
      getMovieById,
      addMovie,
      updateMovie,
      deleteMovie,
      rateMovie,
      incrementViewCount,
      hasUserRated,
      getNextEpisode,
      addToWatchlist,
      removeFromWatchlist,
      trackEpisodeView,
      isEpisodeViewed
  };

  return (
    <MovieContext.Provider value={value}>
      {children}
    </MovieContext.Provider>
  );
}

export function useMovies() {
  const context = useContext(MovieContext);
  if (context === undefined) {
    throw new Error('useMovies-t egy MovieProvider-en belül kell használni');
  }
  return context;
}
