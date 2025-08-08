
'use client';

import { useMemo, useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { useMovies } from '@/context/movie-context';
import { MovieCard } from '@/components/movies/movie-card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { genres as allGenres, types as allTypes } from '@/lib/types';
import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationNext, PaginationLink, PaginationEllipsis } from '@/components/ui/pagination';
import { ListFilter } from 'lucide-react';

const MOVIES_PER_PAGE = 12;

export default function BrowsePage() {
  const { movies } = useMovies();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [typeFilter, setTypeFilter] = useState(() => searchParams.get('type') || 'all');
  const [genreFilters, setGenreFilters] = useState<string[]>(() => {
    const genres = searchParams.get('genres');
    return genres ? genres.split(',') : [];
  });
  const currentPage = Number(searchParams.get('page')) || 1;

  const updateURLParams = useCallback(() => {
    const newParams = new URLSearchParams(searchParams.toString());
    if (typeFilter !== 'all') {
      newParams.set('type', typeFilter);
    } else {
        newParams.delete('type');
    }
    if (genreFilters.length > 0) {
      newParams.set('genres', genreFilters.join(','));
    } else {
        newParams.delete('genres');
    }
    newParams.set('page', '1');
    router.push(`${pathname}?${newParams.toString()}`);
  }, [typeFilter, genreFilters, router, pathname, searchParams]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
        const newParams = new URLSearchParams(searchParams.toString());
        if (typeFilter !== 'all') newParams.set('type', typeFilter); else newParams.delete('type');
        if (genreFilters.length > 0) newParams.set('genres', genreFilters.join(',')); else newParams.delete('genres');
        newParams.set('page', '1');
        
        if (newParams.toString() !== new URLSearchParams(searchParams).toString()) {
            router.push(`${pathname}?${newParams.toString()}`);
        }
    }, 300);

    return () => clearTimeout(timeoutId);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typeFilter, genreFilters]);
  

  const filteredMovies = useMemo(() => {
    return movies.filter(movie => {
      const typeMatch = typeFilter === 'all' || movie.type === typeFilter;
      const genreMatch = genreFilters.length === 0 || genreFilters.every(g => movie.genres.includes(g));
      return typeMatch && genreMatch;
    });
  }, [movies, typeFilter, genreFilters]);

  const totalPages = Math.ceil(filteredMovies.length / MOVIES_PER_PAGE) || 1;
  const paginatedMovies = filteredMovies.slice(
    (currentPage - 1) * MOVIES_PER_PAGE,
    currentPage * MOVIES_PER_PAGE
  );

  const handleTypeChange = (value: string) => {
    setTypeFilter(value);
  };
  
  const handleGenreChange = (genre: string) => {
    setGenreFilters(prev => {
        const newGenres = prev.includes(genre)
            ? prev.filter(g => g !== genre)
            : [...prev, genre];
        return newGenres;
    });
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', String(newPage));
    router.push(`${pathname}?${newParams.toString()}`);
  }

  const getPaginationItems = useCallback(() => {
    const pageCount = totalPages;
    if (pageCount <= 1) return [1];

    const items: (number | string)[] = [];
    const siblingCount = 1;
    const boundaryCount = 1;

    if (pageCount <= (boundaryCount * 2) + (siblingCount * 2) + 2) {
      for (let i = 1; i <= pageCount; i++) {
        items.push(i);
      }
      return items;
    }

    for (let i = 1; i <= boundaryCount; i++) {
      items.push(i);
    }
    
    const leftSiblingIndex = Math.max(currentPage - siblingCount, boundaryCount + 1);
    if (leftSiblingIndex > boundaryCount + 1) {
      items.push('ellipsis-left');
    }

    const rightSiblingIndex = Math.min(currentPage + siblingCount, pageCount - boundaryCount);
    for (let i = leftSiblingIndex; i <= rightSiblingIndex; i++) {
       items.push(i);
    }
    
    if (rightSiblingIndex < pageCount - boundaryCount) {
      items.push('ellipsis-right');
    }
    
    for (let i = pageCount - boundaryCount + 1; i <= pageCount; i++) {
       if(!items.includes(i)) items.push(i);
    }

    return items;
  }, [totalPages, currentPage]);

  const paginationItems = getPaginationItems();

  return (
    <div className="container mx-auto px-4 py-24 sm:py-32">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <h1 className="text-4xl font-bold font-headline">Böngészés</h1>
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <Select value={typeFilter} onValueChange={handleTypeChange}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Típus" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Összes típus</SelectItem>
              {allTypes.map(type => (
                <SelectItem key={type} value={type}>{type}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="w-full sm:w-[180px]">
                <ListFilter className="mr-2 h-4 w-4" />
                Műfajok
                {genreFilters.length > 0 && ` (${genreFilters.length})`}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
                <DropdownMenuLabel>Műfajok szűrése</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {allGenres.map(genre => (
                    <DropdownMenuCheckboxItem
                        key={genre}
                        checked={genreFilters.includes(genre)}
                        onCheckedChange={() => handleGenreChange(genre)}
                        onSelect={(e) => e.preventDefault()}
                    >
                        {genre}
                    </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>

        </div>
      </div>

      {paginatedMovies.length > 0 ? (
         <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {paginatedMovies.map(movie => (
                <MovieCard key={movie.id} movie={movie} />
            ))}
        </div>
      ) : (
        <div className="text-center py-16">
            <h2 className="text-2xl font-semibold">Nincsenek a szűrőnek megfelelő találatok.</h2>
            <p className="text-muted-foreground mt-2">Próbáljon más szűrési feltételeket megadni.</p>
        </div>
      )}


      <div className="mt-12">
          <Pagination>
          <PaginationContent>
              <PaginationItem>
              <PaginationPrevious 
                  onClick={() => handlePageChange(currentPage - 1)}
                  className={currentPage === 1 ? "pointer-events-none opacity-50" : undefined}
              />
              </PaginationItem>
              
              {paginationItems.map((item, index) => {
                if (typeof item === 'string') {
                  return <PaginationItem key={`${item}-${index}`}><PaginationEllipsis /></PaginationItem>;
                }
                return (
                  <PaginationItem key={item}>
                    <PaginationLink 
                      isActive={item === currentPage}
                      onClick={() => handlePageChange(item)}
                    >
                      {item}
                    </PaginationLink>
                  </PaginationItem>
                )
              })}
              
              <PaginationItem>
              <PaginationNext 
                  onClick={() => handlePageChange(currentPage + 1)}
                  className={currentPage === totalPages ? "pointer-events-none opacity-50" : undefined}
              />
              </PaginationItem>
          </PaginationContent>
          </Pagination>
      </div>
    </div>
  );
}
