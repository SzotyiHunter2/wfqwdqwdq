

export type Episode = {
  id: string;
  movie_id?: string;
  title: string;
  video_url: string;
  episode_number: number;
  season: number;
  created_at?: string;
  duration: string;
  description?: string;
  quality: Quality;
  thumbnail_url?: string;
};

export type Movie = {
  id: string;
  title: string;
  description: string;
  poster_url: string;
  hero_url: string;
  trailer_url?: string;
  rating: number;
  views: number;
  age_rating: AgeRating;
  quality: Quality;
  year: string;
  duration: string;
  genres: string[];
  type: MovieType;
  is_featured: boolean;
  episodes?: Episode[];
};

export type MovieData = Omit<Movie, 'id' | 'rating' | 'views'>;

export type AgeRating = "Korhatár nélkül" | "6+" | "12+" | "16+" | "18+";
export const ageRatings: AgeRating[] = ["Korhatár nélkül", "6+", "12+", "16+", "18+"];

export type Quality = "720p (HD)" | "1080p (FullHD)" | "1440p" | "4K";
export const qualities: Quality[] = ["720p (HD)", "1080p (FullHD)", "1440p", "4K"];

export type MovieType = "Film" | "Sorozat";
export const types: MovieType[] = ["Film", "Sorozat"];

export const genres: string[] = ["Akció", "Kaland", "Vígjáték", "Dráma", "Fantasy", "Horror", "Sci-Fi", "Thriller", "Romantikus", "Dokumentumfilm", "Krimi", "Misztikus"];
