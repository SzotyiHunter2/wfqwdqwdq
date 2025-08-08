
import { promises as fs } from 'fs';
import path from 'path';
import { type NextRequest, NextResponse } from 'next/server';
import type { Movie, MovieData } from '@/lib/types';

const moviesFilePath = path.join(process.cwd(), 'public', 'movies.json');

async function readMovies(): Promise<Movie[]> {
    try {
        const fileContent = await fs.readFile(moviesFilePath, 'utf-8');
        return JSON.parse(fileContent);
    } catch (error) {
        // If the file doesn't exist, return an empty array
        if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
            return [];
        }
        throw error;
    }
}

async function writeMovies(movies: Movie[]): Promise<void> {
    await fs.writeFile(moviesFilePath, JSON.stringify(movies, null, 2), 'utf-8');
}

// GET - Not really needed as client fetches JSON directly, but good for testing
export async function GET() {
    try {
        const movies = await readMovies();
        return NextResponse.json(movies);
    } catch (error) {
        return NextResponse.json({ message: "Szerver hiba a fájl olvasásakor.", error: (error as Error).message }, { status: 500 });
    }
}

// POST - Add a new movie
export async function POST(req: NextRequest) {
    try {
        const newMovieData: MovieData = await req.json();
        const movies = await readMovies();
        
        const newMovie: Movie = {
            ...newMovieData,
            id: String(Date.now() + Math.random()), // Simple unique ID
            rating: 0,
            views: 0,
        };
        
        movies.push(newMovie);
        await writeMovies(movies);

        return NextResponse.json(newMovie, { status: 201 });
    } catch (error) {
        return NextResponse.json({ message: "Hiba az új film hozzáadásakor.", error: (error as Error).message }, { status: 500 });
    }
}

// PUT - Update an existing movie
export async function PUT(req: NextRequest) {
    try {
        const updatedMovieData: Partial<Movie> & { id: string } = await req.json();
        let movies = await readMovies();

        const movieIndex = movies.findIndex(m => m.id === updatedMovieData.id);

        if (movieIndex === -1) {
            return NextResponse.json({ message: "A film nem található." }, { status: 404 });
        }

        movies[movieIndex] = { ...movies[movieIndex], ...updatedMovieData };
        await writeMovies(movies);

        return NextResponse.json(movies[movieIndex]);
    } catch (error) {
        return NextResponse.json({ message: "Hiba a film frissítésekor.", error: (error as Error).message }, { status: 500 });
    }
}

// DELETE - Delete a movie
export async function DELETE(req: NextRequest) {
    try {
        const { id } = await req.json();
        let movies = await readMovies();
        
        const movieIndex = movies.findIndex(m => m.id === id);

        if (movieIndex === -1) {
            return NextResponse.json({ message: "A film nem található." }, { status: 404 });
        }

        movies.splice(movieIndex, 1);
        await writeMovies(movies);

        return NextResponse.json({ message: "Film sikeresen törölve." }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ message: "Hiba a film törlésekor.", error: (error as Error).message }, { status: 500 });
    }
}
