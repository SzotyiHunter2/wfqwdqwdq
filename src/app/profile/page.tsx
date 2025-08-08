
'use client';

import { useAuth } from '@/hooks/use-auth';
import { useMovies } from '@/context/movie-context';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Film, Clapperboard, Clock, History, User, KeyRound, Pencil, Bookmark } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import type { Movie } from '@/lib/types';

function PasswordForm() {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();
     const { user } = useAuth();

    const PasswordFormSchema = z.object({
        newPassword: z.string().min(6, 'Az új jelszónak legalább 6 karakterből kell állnia.'),
        confirmPassword: z.string(),
    }).refine((data) => data.newPassword === data.confirmPassword, {
        message: "Az új jelszavak nem egyeznek.",
        path: ["confirmPassword"],
    });
    type PasswordFormValues = z.infer<typeof PasswordFormSchema>;

    const form = useForm<PasswordFormValues>({
        resolver: zodResolver(PasswordFormSchema),
        defaultValues: { newPassword: '', confirmPassword: '' },
    });

    const onSubmit = (values: PasswordFormValues) => {
        if (!user) return;
        startTransition(() => {
            try {
                const users = JSON.parse(localStorage.getItem('users') || '[]');
                const userIndex = users.findIndex((u: any) => u.username === user.username);
                if (userIndex > -1) {
                    users[userIndex].password = values.newPassword;
                    localStorage.setItem('users', JSON.stringify(users));
                    toast({ title: "Siker", description: "Jelszó sikeresen frissítve."});
                    form.reset();
                } else {
                     throw new Error("User not found in localStorage.");
                }
            } catch (error) {
                 const message = error instanceof Error ? error.message : "Ismeretlen hiba.";
                 toast({ title: "Hiba", description: message, variant: "destructive" });
            }
        });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><KeyRound /> Jelszó módosítása</CardTitle>
                 <CardDescription>Adja meg az új jelszavát.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="newPassword"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Új jelszó</FormLabel>
                                    <FormControl>
                                        <Input type="password" {...field} disabled={isPending} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="confirmPassword"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Új jelszó megerősítése</FormLabel>
                                    <FormControl>
                                        <Input type="password" {...field} disabled={isPending} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="submit" disabled={isPending}>Jelszó cseréje</Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}


export default function ProfilePage() {
    const { user, loading: authLoading } = useAuth();
    const { viewHistory, getMovieById, loading: moviesLoading } = useMovies();
    const router = useRouter();

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        }
    }, [user, authLoading, router]);
    
    const parseDuration = (duration: string | undefined): number => {
        if (!duration) return 0;
        
        let totalMinutes = 0;
        const parts = duration.toLowerCase().split(' ');

        const percIndex = parts.indexOf('perc');
        if (percIndex > -1 && parts.length > percIndex) {
            const minutes = parseInt(parts[percIndex - 1]);
            if (!isNaN(minutes)) return minutes;
        }

        const oraIndex = parts.indexOf('óra');
        if (oraIndex > -1 && parts.length > oraIndex) {
            const hours = parseInt(parts[oraIndex - 1]);
            if (!isNaN(hours)) totalMinutes += hours * 60;
        }
        
        return totalMinutes;
    };

    const stats = useMemo(() => {
        if (!viewHistory || viewHistory.length === 0) {
            return {
                watchedMovies: 0,
                watchedSeries: 0,
                totalTimeWatched: '0 óra 0 perc',
                recentHistory: []
            };
        }

        const uniqueMovieIds = new Set<string>();
        viewHistory.forEach(item => uniqueMovieIds.add(item.movieId));
        
        let totalMinutes = 0;
        const watchedMovies: Movie[] = [];
        const watchedSeries: Movie[] = [];
        
        uniqueMovieIds.forEach(id => {
            const movie = getMovieById(id);
            if (!movie) return;

            if (movie.type === 'Film') {
                if (!watchedMovies.some(m => m.id === id)) {
                   watchedMovies.push(movie);
                   totalMinutes += parseDuration(movie.duration);
                }
            } else {
                 if (!watchedSeries.some(s => s.id === id)) {
                    watchedSeries.push(movie);
                    if(movie.duration) {
                        totalMinutes += parseDuration(movie.duration);
                    }
                }
            }
        });
        
        const detailedHistory = viewHistory.map(item => {
            const movie = getMovieById(item.movieId);
            if (!movie) return null;
            return {
                movieId: item.movieId,
                timestamp: new Date(item.watchedAt),
                movieTitle: movie.title,
                posterUrl: movie.poster_url,
                movieType: movie.type,
            };
        }).filter(Boolean).sort((a,b) => b!.timestamp.getTime() - a!.timestamp.getTime()).slice(0, 10);
        
        const totalHours = Math.floor(totalMinutes / 60);
        const remainingMinutes = totalMinutes % 60;

        return {
            watchedMovies: watchedMovies.length,
            watchedSeries: watchedSeries.length,
            totalTimeWatched: `${totalHours} óra ${remainingMinutes} perc`,
            recentHistory: detailedHistory,
        };

    }, [viewHistory, getMovieById]);

    if (authLoading || moviesLoading || !user) {
        return (
            <div className="container mx-auto px-4 py-24 sm:py-32">
                <div className="max-w-4xl mx-auto space-y-8">
                     <Skeleton className="h-10 w-1/3 mb-8" />
                     <div className="grid gap-4 md:grid-cols-3">
                         <Skeleton className="h-32 w-full" />
                         <Skeleton className="h-32 w-full" />
                         <Skeleton className="h-32 w-full" />
                     </div>
                     <Skeleton className="h-10 w-1/4" />
                     <div className="space-y-4">
                        <Skeleton className="h-20 w-full" />
                        <Skeleton className="h-20 w-full" />
                        <Skeleton className="h-20 w-full" />
                     </div>
                </div>
            </div>
        );
    }
    
    return (
        <div className="container mx-auto px-4 py-24 sm:py-32">
            <div className="max-w-4xl mx-auto space-y-12">
                <div>
                    <div className="mb-8">
                        <h1 className="text-4xl font-bold font-headline">Profilom - {user.username}</h1>
                        <p className="text-muted-foreground">{user.username}</p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Megnézett Filmek</CardTitle>
                                <Film className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stats.watchedMovies}</div>
                                <p className="text-xs text-muted-foreground">különböző film</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Megnézett Sorozatok</CardTitle>
                                <Clapperboard className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stats.watchedSeries}</div>
                                 <p className="text-xs text-muted-foreground">különböző sorozat</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Teljes Nézési Idő</CardTitle>
                                <Clock className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stats.totalTimeWatched}</div>
                                <p className="text-xs text-muted-foreground">film- és sorozatnézéssel töltve</p>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-4">
                        <h2 className="text-2xl font-bold font-headline">Fiók beállítások</h2>
                        <PasswordForm />
                   </div>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline mb-6 flex items-center gap-2">
                        <History />
                        Nézési Előzmények
                    </h2>
                    {stats.recentHistory.length > 0 ? (
                        <div className="space-y-4">
                            {stats.recentHistory.map((item, index) => (
                                <Link href={`/movies/${item!.movieId}`} key={`${item!.movieId}-${item!.timestamp.getTime()}-${index}`} className="block">
                                    <Card className="hover:bg-card/80 transition-colors">
                                        <CardContent className="p-4 flex items-center gap-4">
                                            <Image src={item!.posterUrl!} alt={item!.movieTitle!} width={60} height={90} className="rounded-md object-cover" />
                                            <div className="flex-grow">
                                                <h3 className="font-semibold">{item!.movieTitle}</h3>
                                                <p className="text-sm text-muted-foreground">
                                                    {item!.movieType === 'Sorozat' ? 'Epizód megnézve' : 'Film megnézve'}
                                                </p>
                                                <p className="text-xs text-muted-foreground mt-1">
                                                    {item!.timestamp.toLocaleString('hu-HU')}
                                                </p>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16 border-2 border-dashed border-muted-foreground/30 rounded-lg">
                            <History className="mx-auto h-12 w-12 text-muted-foreground" />
                            <h2 className="mt-6 text-xl font-semibold">Még nincsenek nézési előzményeid.</h2>
                            <p className="mt-2 text-muted-foreground">
                                Kezdj el filmeket vagy sorozatokat nézni, hogy itt megjelenjenek.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
