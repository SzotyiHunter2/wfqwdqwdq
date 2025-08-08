
'use client';
import { AddMovieForm } from '@/components/movies/add-movie-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function AddMoviePage() {
    const { user, loading } = useAuth();
    const router = useRouter();
    
    const isAdmin = user?.isAdmin || false;

    useEffect(() => {
        if (!loading && (!user || !isAdmin)) {
            router.push('/login');
        }
    }, [user, loading, router, isAdmin]);


    if (loading || !user || !isAdmin) {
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

  return (
    <div className="container mx-auto px-4 py-24 sm:py-32">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Új Film Hozzáadása</CardTitle>
            <CardDescription>
              Töltse ki az űrlapot egy új film vagy sorozat hozzáadásához.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AddMovieForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
