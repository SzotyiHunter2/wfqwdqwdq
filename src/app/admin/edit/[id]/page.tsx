
'use client';
import { AddMovieForm } from '@/components/movies/add-movie-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';
import { useMovies } from '@/context/movie-context';
import { useParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function EditMoviePage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const params = useParams();
    const { getMovieById, loading: moviesLoading } = useMovies();

    const movieId = typeof params.id === 'string' ? params.id : '';
    const movie = getMovieById(movieId);
    
    const isAdmin = user?.isAdmin || false;

    useEffect(() => {
        if (!authLoading && (!user || !isAdmin)) {
            router.push('/login');
        }
    }, [user, authLoading, router, isAdmin]);
    
    if (authLoading || moviesLoading || !user || !isAdmin) {
         return (
             <div className="container mx-auto px-4 py-24 sm:py-32">
                <div className="max-w-2xl mx-auto">
                    <Card>
                        <CardHeader>
                            <Skeleton className="h-8 w-1/2" />
                            <Skeleton className="h-4 w-3/4 mt-2" />
                        </CardHeader>
                        <CardContent>
                           <div className="space-y-6">
                                <Skeleton className="h-10 w-full" />
                                <Skeleton className="h-24 w-full" />
                                <Skeleton className="h-10 w-full" />
                           </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }
    
    if (!movie) {
        return (
            <div className="container mx-auto px-4 py-24 sm:py-32 text-center">
                <h1 className="text-2xl font-bold">A film nem található.</h1>
                <p className="text-muted-foreground mt-2">Lehet, hogy a megadott azonosító érvénytelen.</p>
            </div>
        )
    }

  return (
    <div className="container mx-auto px-4 py-24 sm:py-32">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Film Szerkesztése</CardTitle>
            <CardDescription>
              Módosítsa a(z) &quot;{movie.title}&quot; című film vagy sorozat adatait.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AddMovieForm movieToEdit={movie} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
