
'use client';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useMovies } from '@/context/movie-context';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Trash2, Star, Eye, Pencil, Search } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationNext, PaginationLink } from '@/components/ui/pagination';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

const MOVIES_PER_PAGE = 5;

export default function AdminMoviesPage() {
    const { user, logout, loading: authLoading } = useAuth();
    const { movies, deleteMovie, loading: moviesLoading } = useMovies();
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);

    const filteredMovies = useMemo(() => {
        if (!searchTerm) return movies;
        const lowercasedTerm = searchTerm.toLowerCase();
        return movies.filter(movie =>
            movie.title.toLowerCase().includes(lowercasedTerm)
        );
    }, [movies, searchTerm]);

    const totalPages = Math.ceil(filteredMovies.length / MOVIES_PER_PAGE);

    const paginatedMovies = useMemo(() => {
        const startIndex = (currentPage - 1) * MOVIES_PER_PAGE;
        return filteredMovies.slice(startIndex, startIndex + MOVIES_PER_PAGE);
    }, [filteredMovies, currentPage]);
    
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const handlePageChange = (page: number) => {
        if (page > 0 && page <= totalPages) {
            setCurrentPage(page);
        }
    }


    if (authLoading || moviesLoading) {
        return (
             <div className="w-full">
                <Card>
                    <CardHeader>
                        <Skeleton className="h-8 w-64" />
                        <Skeleton className="h-4 w-80 mt-2" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-24 w-full" />
                        <Skeleton className="h-24 w-full" />
                        <Skeleton className="h-24 w-full" />
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="w-full">
             <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-4xl font-bold">Admin Panel</h1>
                    <p className="text-muted-foreground">Üdv, {user?.username}.</p>
                </div>
                <Button onClick={logout} variant="destructive">Kijelentkezés</Button>
            </div>
            <Card>
                <CardHeader>
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <CardTitle>Filmek Kezelése</CardTitle>
                            <CardDescription>Itt adhat hozzá, szerkeszthet vagy törölhet filmeket.</CardDescription>
                        </div>
                         <div className="flex sm:flex-row flex-col-reverse gap-4 w-full sm:w-auto">
                            <div className="relative sm:w-64 w-full">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <Input 
                                    placeholder="Keresés cím alapján..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                            <Button asChild className="w-full sm:w-auto">
                                <Link href="/add">
                                    Új Film Hozzáadása
                                </Link>
                            </Button>
                         </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="space-y-6">
                        {paginatedMovies.map(movie => {
                            const formattedDuration = /^\d+$/.test(movie.duration) ? `${movie.duration} perc` : movie.duration;
                            return (
                                <div key={movie.id} className="flex items-center gap-6 p-4 border rounded-lg">
                                    <Image src={movie.poster_url || "https://placehold.co/80x120.png"} alt={movie.title} width={80} height={120} className="rounded-md object-cover" />
                                    <div className="flex-grow">
                                        <h3 className="text-xl font-semibold">{movie.title}</h3>
                                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mt-1">
                                            <span>{movie.year}</span>
                                            <span>{formattedDuration}</span>
                                            <div className="flex flex-wrap gap-1">
                                                {Array.isArray(movie.genres) && movie.genres.map(g => <Badge key={g} variant="outline">{g}</Badge>)}
                                            </div>
                                            <div className="flex items-center gap-1"><Star className="w-4 h-4 text-primary" /> {movie.rating.toFixed(1)}</div>
                                            <div className="flex items-center gap-1"><Eye className="w-4 h-4" /> {movie.views.toLocaleString()}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button variant="outline" size="icon" asChild>
                                            <Link href={`/admin/edit/${movie.id}`}>
                                                <Pencil className="h-4 w-4" />
                                            </Link>
                                        </Button>
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button variant="destructive" size="icon"><Trash2 className="h-4 w-4" /></Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                <AlertDialogTitle>Biztosan törli?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    Ez a művelet nem vonható vissza. A(z) "{movie.title}" véglegesen törlődik.
                                                </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                <AlertDialogCancel>Mégse</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => deleteMovie(movie.id)}>Törlés</AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>

                                    </div>
                                </div>
                            )
                        })}
                         {paginatedMovies.length === 0 && (
                            <div className="text-center py-10">
                                <p className="text-muted-foreground">Nincs a keresésnek megfelelő film.</p>
                            </div>
                        )}
                    </div>
                    {totalPages > 1 && (
                        <div className="mt-8">
                            <Pagination>
                                <PaginationContent>
                                    <PaginationItem>
                                        <PaginationPrevious 
                                            onClick={() => handlePageChange(currentPage - 1)}
                                            className={currentPage === 1 ? "pointer-events-none opacity-50" : undefined}
                                        />
                                    </PaginationItem>
                                    {[...Array(totalPages)].map((_, i) => (
                                        <PaginationItem key={i}>
                                            <PaginationLink
                                                isActive={currentPage === i + 1}
                                                onClick={() => handlePageChange(i + 1)}
                                            >
                                                {i + 1}
                                            </PaginationLink>
                                        </PaginationItem>
                                    ))}
                                    <PaginationItem>
                                        <PaginationNext 
                                            onClick={() => handlePageChange(currentPage + 1)}
                                            className={currentPage === totalPages ? "pointer-events-none opacity-50" : undefined}
                                        />
                                    </PaginationItem>
                                </PaginationContent>
                            </Pagination>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
