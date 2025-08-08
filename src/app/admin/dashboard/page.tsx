
'use client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useMovies } from "@/context/movie-context";
import { Film, Clapperboard, Eye, Star, Palette } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Pie, PieChart, Cell } from "recharts";
import { useMemo } from 'react';
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF', '#FF4560', '#775DD0', '#546E7A', '#26a69a', '#D10CE8'];

export default function AdminDashboardPage() {
    const { movies, loading } = useMovies();

    const stats = useMemo(() => {
        if (!movies) return null;
        const totalViews = movies.reduce((acc, movie) => acc + movie.views, 0);
        const filmCount = movies.filter(m => m.type === 'Film').length;
        const seriesCount = movies.filter(m => m.type === 'Sorozat').length;
        const topRatedMovies = [...movies].sort((a, b) => b.rating - a.rating).slice(0, 5);
        const mostViewedMovies = [...movies].sort((a, b) => b.views - a.views).slice(0, 5);
        
        const genreCounts = movies.flatMap(m => m.genres).reduce((acc, genre) => {
            acc[genre] = (acc[genre] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        const genreData = Object.entries(genreCounts).map(([name, value]) => ({ name, value }));

        return {
            totalMovies: movies.length,
            totalViews,
            filmCount,
            seriesCount,
            topRatedMovies,
            mostViewedMovies,
            genreData
        }
    }, [movies]);

    if (loading || !stats) {
        return <div>Adatok betöltése...</div>
    }

    return (
        <div className="space-y-8">
             <h1 className="text-4xl font-bold">Vezérlőpult</h1>
             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Összes Tartalom</CardTitle>
                        <Clapperboard className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalMovies}</div>
                        <p className="text-xs text-muted-foreground">darab film és sorozat</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Összes Megtekintés</CardTitle>
                        <Eye className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalViews.toLocaleString()}</div>
                         <p className="text-xs text-muted-foreground">a teljes platformon</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Filmek / Sorozatok</CardTitle>
                        <Film className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.filmCount} / {stats.seriesCount}</div>
                        <p className="text-xs text-muted-foreground">arány</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Átlagos Értékelés</CardTitle>
                        <Star className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                           {(movies.reduce((acc, m) => acc + m.rating, 0) / movies.length).toFixed(2)}
                        </div>
                        <p className="text-xs text-muted-foreground">az összes tartalom átlaga</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Műfajok Eloszlása</CardTitle>
                        <CardDescription>A tartalmak száma műfajok szerint.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie data={stats.genreData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                                     {stats.genreData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Legnépszerűbb Tartalmak</CardTitle>
                        <CardDescription>Az 5 legtöbbet megtekintett film és sorozat.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                       {stats.mostViewedMovies.map(movie => (
                           <div key={movie.id} className="flex items-center gap-4">
                                <Image src={movie.poster_url || "https://placehold.co/40x60.png"} alt={movie.title} width={40} height={60} className="rounded-sm object-cover" />
                                <div className="flex-grow">
                                    <Link href={`/movies/${movie.id}`} className="font-semibold hover:underline">{movie.title}</Link>
                                    <p className="text-sm text-muted-foreground">{movie.views.toLocaleString()} megtekintés</p>
                                </div>
                                <Badge variant="secondary">{movie.type}</Badge>
                           </div>
                       ))}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
