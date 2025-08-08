
'use client';

import { type Movie } from '@/lib/types';
import { MovieCard } from './movie-card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from '@/components/ui/carousel';
import { useState, useEffect } from 'react';

interface MovieCarouselProps {
  title: string;
  movies: Movie[];
}

export function MovieCarousel({ title, movies }: MovieCarouselProps) {
  const [api, setApi] = useState<CarouselApi>()
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (!api) {
      return
    }
    // You can use the API here
  }, [api])


  if (!movies || movies.length === 0) return null;
  
  const anchorId = title.toLowerCase().replace(/ /g, '-');

  return (
    <section id={anchorId} className="w-full">
        <div className="container">
            <h2 className="text-2xl font-bold mb-4 font-headline pl-4 md:pl-0">{title}</h2>
            <Carousel
                setApi={setApi}
                opts={{
                align: 'start',
                loop: movies.length > 5,
                watchDrag: isMobile,
                }}
                className="w-full"
            >
                <CarouselContent className="-ml-4">
                {movies.map((movie, index) => {
                    return (
                        <CarouselItem key={`${movie.id}-${index}`} className="basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/5 xl:basis-1/6 pl-4">
                            <MovieCard movie={movie} />
                        </CarouselItem>
                    )
                })}
                </CarouselContent>
                <CarouselPrevious />
                <CarouselNext />
            </Carousel>
      </div>
    </section>
  );
}
