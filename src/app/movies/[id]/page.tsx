'use client';
import { useParams } from 'next/navigation';
import { useMovies } from '@/context/movie-context';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Eye, Film, Calendar, Clock, Star, PlayCircle, CheckCircle2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import type { Episode, Movie } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';
import { StarRating } from '@/components/movies/star-rating';
import { PrimeVideoPlayer } from '@/components/player/prime-video-player';
import { WatchlistButton } from '@/components/movies/watchlist-button';
import Link from 'next/link';

const getInitialEpisode = (movie: Movie | undefined, isEpisodeViewed: (url: string) => boolean): Episode | null => {
    if (!movie || !movie.episodes) return null;
    if (movie.type === 'Film' && movie.episodes.length > 0) {
        return movie.episodes[0];
    }
    if (movie.type === 'Sorozat' && movie.episodes && movie.episodes.length > 0) {
        const sortedEpisodes = [...movie.episodes].sort((a,b) => a.season - b.season || a.episode_number - b.episode_number);
        const firstUnwatched = sortedEpisodes.find(episode => !isEpisodeViewed(episode.id));
        return firstUnwatched || sortedEpisodes[0];
    }
    return null;
}

export default function MovieDetailPage() {
  const params = useParams();
  const { id } = params;
  const { getMovieById, loading, getNextEpisode, trackEpisodeView, isEpisodeViewed } = useMovies();
  const { user } = useAuth();
  
  const movieId = typeof id === 'string' ? id : '';
  const movie = getMovieById(movieId);
  
  const [activeEpisode, setActiveEpisode] = useState<Episode | null>(null);
  const [selectedSeasonNumber, setSelectedSeasonNumber] = useState<number>(1);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [shouldAutoPlay, setShouldAutoPlay] = useState(false);
  
  useEffect(() => {
    if(movie && !activeEpisode) {
        const initialEpisode = getInitialEpisode(movie, isEpisodeViewed);
        if (initialEpisode) {
            setActiveEpisode(initialEpisode);
            setShouldAutoPlay(false);
            const seasonOfInitialEpisode = movie.episodes?.find(e => e.id === initialEpisode.id)?.season;
            if (seasonOfInitialEpisode) {
                setSelectedSeasonNumber(seasonOfInitialEpisode);
            }
        }
    }
  }, [movie, activeEpisode, isEpisodeViewed]);

  const handlePlayEpisode = useCallback((episode: Episode, seasonNumber: number) => {
    setShouldAutoPlay(true);
    setActiveEpisode(episode);
    setSelectedSeasonNumber(seasonNumber);
  }, []);
  
  const handleSeasonChange = useCallback((seasonNumber: number) => {
    setSelectedSeasonNumber(seasonNumber);
  }, []);

  const selectedSeasonEpisodes = useMemo(() => {
    return movie?.episodes?.filter(e => e.season === selectedSeasonNumber).sort((a,b) => a.episode_number - b.episode_number) || [];
  }, [movie?.episodes, selectedSeasonNumber]);

  const availableSeasons = useMemo(() => {
      if (!movie?.episodes) return [];
      const seasonNumbers = new Set(movie.episodes.map(e => e.season));
      return Array.from(seasonNumbers).sort((a,b) => a - b);
  }, [movie?.episodes]);


  const goToNextEpisode = useCallback((autoplay: boolean) => {
    if (!activeEpisode) return;
    const next = getNextEpisode(movieId, activeEpisode.id);
    if (next) {
        setShouldAutoPlay(autoplay);
        setActiveEpisode(next.episode);
        setSelectedSeasonNumber(next.seasonNumber);
    }
  }, [activeEpisode, getNextEpisode, movieId]);

  const handleNextEpisodeClick = useCallback(() => {
    goToNextEpisode(true);
  }, [goToNextEpisode]);
  
  const hasNextEpisode = useMemo(() => {
    if (!activeEpisode) return false;
    return !!getNextEpisode(movieId, activeEpisode.id);
  }, [activeEpisode, getNextEpisode, movieId]);

  const handleEpisodeEnd = useCallback(() => {
    // The user has to click the "Next Episode" button now.
  }, []);

  const handleProgressMilestone = useCallback((episodeId: string) => {
    trackEpisodeView(movieId, episodeId);
  }, [trackEpisodeView, movieId]);

  if (loading || !movie) {
    return (
      <div className="container mx-auto px-4 py-24 sm:py-32">
        <div className="max-w-6xl mx-auto space-y-8">
            <div className="flex flex-col md:flex-row gap-8">
                <Skeleton className="w-full md:w-1/4 aspect-[10/14] rounded-lg" />
                <div className="w-full md:w-3/4 space-y-4">
                    <Skeleton className="h-12 w-3/4" />
                    <Skeleton className="h-6 w-1/4" />
                    <Skeleton className="h-24 w-full" />
                </div>
            </div>
            <Skeleton className="w-full aspect-video rounded-lg" />
        </div>
      </div>
    );
  }

  const genres = Array.isArray(movie.genres) ? movie.genres : [String(movie.genres || '')];
  const formattedDuration = movie.duration;
  
  return (
    <div className="py-24 sm:py-32">
      <div className="container mx-auto px-4">
        
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-8 md:gap-12 mb-12">
            <div className="w-64 md:w-1/3 flex-shrink-0 mx-auto md:mx-0">
                 <Image 
                    src={movie.poster_url || "https://placehold.co/800x1200/262626/FFFFFF.png"} 
                    alt={movie.title}
                    width={800}
                    height={1200}
                    className="w-full h-auto rounded-lg shadow-lg"
                    data-ai-hint="movie poster"
                />
            </div>

            <div className="w-full md:w-3/4 text-foreground">
                <h1 className="text-3xl md:text-5xl font-bold font-headline mb-4">{movie.title}</h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-6">
                    <Badge variant="outline" className="bg-background/50 backdrop-blur-sm"><Calendar className="w-4 h-4 mr-2"/>{movie.year}</Badge>
                    <Badge variant="outline" className="bg-background/50 backdrop-blur-sm"><Clock className="w-4 h-4 mr-2"/>{formattedDuration}</Badge>
                    <Badge variant="outline" className="bg-background/50 backdrop-blur-sm">{movie.age_rating}</Badge>
                    <Badge variant="secondary">{movie.quality}</Badge>
                </div>
                <div className="flex flex-wrap gap-2 mb-6">
                    {genres.map((g) => (
                        <Badge key={g} variant="outline" className="bg-background/50 backdrop-blur-sm"><Film className="w-4 h-4 mr-2"/>{g}</Badge>
                    ))}
                </div>
                <p className="text-lg text-muted-foreground mb-6 max-w-3xl">{movie.description}</p>
                
                 <div className="flex items-center gap-6 text-xl font-semibold mb-6">
                    <div className="flex items-center gap-2">
                        <Eye className="w-6 h-6 text-primary" />
                        <span>{movie.views?.toLocaleString() || 0}</span>
                    </div>
                     {user ? (
                        <StarRating userId={user.username} movieId={movie.id} currentRating={movie.rating} />
                    ) : (
                         <div className="flex items-center gap-2 text-base text-muted-foreground">
                            <Star className="w-6 h-6 mr-1"/>
                             <Link href="/login" className="hover:underline text-primary">
                                Értékeléshez jelentkezz be
                            </Link>
                        </div>
                    )}
                </div>
                <div className="flex items-center gap-4">
                    {user && <WatchlistButton movie={movie} size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/80 border-secondary">
                        Kedvenceim
                        </WatchlistButton>
                    }
                </div>
            </div>
        </div>
        
        <div className="max-w-5xl mx-auto">
            {activeEpisode ? (
              <PrimeVideoPlayer
                key={activeEpisode.id}
                src={activeEpisode.video_url}
                poster={movie.hero_url}
                onEnded={handleEpisodeEnd}
                onNextEpisodeClick={handleNextEpisodeClick}
                hasNextEpisode={hasNextEpisode}
                onFullScreenChange={setIsFullScreen}
                autoPlay={shouldAutoPlay}
                onProgressMilestone={() => handleProgressMilestone(activeEpisode.id)}
              />
            ) : (
                 <div className="w-full aspect-video rounded-lg overflow-hidden bg-black flex items-center justify-center">
                    <p className="text-muted-foreground">Nincs lejátszható tartalom.</p>
                 </div>
            )}
        </div>

        {movie.type === 'Sorozat' && availableSeasons.length > 0 && (
          <div className="max-w-5xl mx-auto mt-12 mb-8">
              <div className="mb-6 flex items-center gap-4 border-b border-border">
                  {availableSeasons.map(seasonNumber => (
                      <button
                          key={seasonNumber}
                          onClick={() => handleSeasonChange(seasonNumber)}
                          className={cn(
                          "rounded-b-none border-b-2 border-transparent pb-3 transition-colors duration-200 text-lg",
                          selectedSeasonNumber === seasonNumber ? "border-primary text-primary font-semibold" : "text-muted-foreground hover:text-foreground"
                          )}
                      >
                          {seasonNumber}. Évad
                      </button>
                  ))}
              </div>
            <div className="flex flex-col gap-4">
              {selectedSeasonEpisodes.map((episode, index) => {
                const isCurrentlyPlaying = activeEpisode?.id === episode.id;
                const isViewed = isEpisodeViewed(episode.id);
                const formattedEpisodeDuration = /^\d+$/.test(episode.duration) ? `${episode.duration} perc` : episode.duration;
                return (
                  <button
                    key={episode.id}
                    onClick={() => handlePlayEpisode(episode, episode.season)}
                    className={cn(
                      'w-full text-left rounded-lg flex items-center gap-4 transition-all duration-200 group p-2',
                      isCurrentlyPlaying ? 'bg-card ring-2 ring-primary' : 'hover:bg-card'
                    )}
                  >
                    <div className="relative w-48 aspect-video rounded-md overflow-hidden shrink-0">
                      <Image
                        src={
                          episode.thumbnail_url ||
                          `https://placehold.co/320x180/2a2a2a/ffffff.png?text=${encodeURIComponent(episode.title)}`
                        }
                        alt={episode.title}
                        fill
                        className="object-cover transition-transform group-hover:scale-105"
                        data-ai-hint="tv show episode thumbnail"
                      />
                      <div
                        className={cn(
                          'absolute inset-0 bg-black/50 flex items-center justify-center transition-opacity duration-300',
                          !isCurrentlyPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-0'
                        )}
                      >
                        <PlayCircle className="w-10 h-10 text-white" />
                      </div>
                    </div>
                    <div className="flex-grow">
                      <h3 className="font-semibold text-base sm:text-lg line-clamp-2">{episode.episode_number}. {episode.title}</h3>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                        <span>{formattedEpisodeDuration}</span>
                        {isViewed && (
                          <>
                            <span className="text-primary/70">•</span>
                            <span className="flex items-center gap-1 text-primary font-medium">
                              <CheckCircle2 className="w-4 h-4" />
                              <span className="hidden sm:inline">Megnézve</span>
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                     <Badge variant="secondary" className="hidden sm:inline-flex">{episode.quality}</Badge>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
