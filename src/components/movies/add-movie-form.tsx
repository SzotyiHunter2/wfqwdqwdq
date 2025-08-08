
'use client';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMovies } from '@/context/movie-context';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle, Trash2, X } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { ageRatings, genres as allGenres, qualities, types, type Movie, type MovieData, type Episode } from '@/lib/types';
import { useState, useEffect } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

// Note: Supabase uses different field names (snake_case)
const EpisodeSchema = z.object({
    id: z.string().optional(),
    title: z.union([z.string().optional(), z.literal(''), z.null()]),
    video_url: z.string().url('Érvénytelen URL.'),
    duration: z.string().min(1, 'Az időtartam kötelező.'),
    quality: z.enum(qualities),
    thumbnail_url: z.union([z.string().url("Érvénytelen URL.").optional(), z.literal(''), z.null()]),
    episode_number: z.coerce.number().int().min(1),
    season: z.coerce.number().int().min(1),
});

const urlOrEmptyOrNull = z.union([z.string().url().optional(), z.literal(''), z.null()]);

const FormSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1, 'A cím kötelező.'),
  description: z.string().min(10, 'A leírásnak legalább 10 karakter hosszúnak kell lennie.'),
  year: z.string().min(4, 'Az évszám legalább 4 karakter hosszú kell, hogy legyen.'),
  duration: z.string().min(1, 'Az időtartam kötelező.'),
  genres: z.array(z.string()).min(1, 'Legalább egy műfajt ki kell választani.'),
  age_rating: z.enum(ageRatings),
  quality: z.enum(qualities),
  type: z.enum(types),
  is_featured: z.boolean().default(false),
  poster_url: urlOrEmptyOrNull,
  hero_url: urlOrEmptyOrNull,
  trailer_url: urlOrEmptyOrNull,
  episodes: z.array(EpisodeSchema).optional(),
});

type MovieFormValues = z.infer<typeof FormSchema>;

interface AddMovieFormProps {
  movieToEdit?: Movie;
}

const convertToEmbedUrl = (url: string | null | undefined): string | null | undefined => {
    if (!url) return url;
    if (url.includes('youtube.com/watch?v=')) {
        const videoId = url.split('v=')[1].split('&')[0];
        return `https://www.youtube.com/embed/${videoId}`;
    }
    if (url.includes('youtu.be/')) {
        const videoId = url.split('youtu.be/')[1].split('?')[0];
        return `https://www.youtube.com/embed/${videoId}`;
    }
    return url;
};

function DebouncedImageURLInput({
  form,
  fieldName,
  label,
  description,
  previewType,
}: {
  form: any;
  fieldName: 'poster_url' | 'hero_url';
  label: string;
  description: string;
  previewType: 'poster' | 'hero';
}) {
  const [inputValue, setInputValue] = useState(form.getValues(fieldName) || '');
  const formValue = form.watch(fieldName);

  useEffect(() => {
    setInputValue(formValue ?? '');
  }, [formValue]);

  useEffect(() => {
    const handler = setTimeout(() => {
      form.setValue(fieldName, inputValue, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [inputValue, fieldName, form]);

  const isUrlValidForPreview = z.string().url().safeParse(formValue).success && formValue;

  return (
    <FormField
      control={form.control}
      name={fieldName}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <div className="flex items-center gap-2">
            <FormControl>
                <Input
                    placeholder="https://example.com/kep.jpg"
                    {...field}
                    value={field.value ?? ''}
                />
            </FormControl>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => {
                form.setValue(fieldName, '', { shouldValidate: true, shouldDirty: true });
              }}
              className={!field.value ? 'invisible' : ''}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <FormDescription>{description}</FormDescription>
          {isUrlValidForPreview && (
            <div
              className={`mt-4 relative ${
                previewType === 'poster' ? 'aspect-[10/14] w-48' : 'aspect-video w-full'
              } rounded-md overflow-hidden bg-muted`}
            >
              <img src={formValue} alt={`${label} előnézet`} className="w-full h-full object-cover" />
            </div>
          )}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}



export function AddMovieForm({ movieToEdit }: AddMovieFormProps) {
  const { addMovie, updateMovie } = useMovies();
  const { toast } = useToast();
  const router = useRouter();
  
  const form = useForm<MovieFormValues>({
    resolver: zodResolver(FormSchema),
    mode: 'onBlur',
    defaultValues: {
      title: '',
      description: '',
      year: '',
      duration: '',
      genres: [],
      age_rating: 'Korhatár nélkül',
      quality: '1080p (FullHD)',
      type: 'Film',
      is_featured: false,
      poster_url: '',
      hero_url: '',
      trailer_url: '',
      episodes: [],
    },
  });
  
  useEffect(() => {
    if (movieToEdit) {
      const initialData = {
        ...movieToEdit,
        year: String(movieToEdit.year),
        poster_url: movieToEdit.poster_url ?? '',
        hero_url: movieToEdit.hero_url ?? '',
        trailer_url: movieToEdit.trailer_url ?? '',
        episodes: movieToEdit.episodes || [],
      };
      form.reset(initialData as any); // Use any to bypass strict type check for form reset
    }
  }, [movieToEdit, form]);


  const selectedType = form.watch('type');

  const onSubmit = async (data: MovieFormValues) => {
    const processedData = {
        ...data,
        trailer_url: convertToEmbedUrl(data.trailer_url),
        episodes: data.episodes?.map(ep => ({
            ...ep,
            video_url: convertToEmbedUrl(ep.video_url) as string,
        }))
    };
    try {
        if (movieToEdit) {
            await updateMovie(movieToEdit.id, processedData);
        } else {
            // @ts-ignore
            await addMovie(processedData);
        }
        router.push('/admin');
    } catch (error) {
       toast({ title: 'Hiba történt', description: `Nem sikerült menteni a filmet.`, variant: 'destructive' });
       console.error(error);
    }
  };


  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cím</FormLabel>
              <FormControl><Input placeholder="pl. Kozmikus Odüsszeia" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Leírás</FormLabel>
              <FormControl><Textarea placeholder="Egy izgalmas utazás..." {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <DebouncedImageURLInput
              form={form}
              fieldName="poster_url"
              label="Borítókép URL"
              description="Javasolt méretarány: 2:3"
              previewType="poster"
            />
            <DebouncedImageURLInput
              form={form}
              fieldName="hero_url"
              label="Háttérkép (Hero) URL"
              description="Javasolt méretarány: 16:9"
              previewType="hero"
            />
        </div>

        <FormField
          control={form.control}
          name="trailer_url"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Trailer URL</FormLabel>
                <div className="flex items-center gap-2">
                    <FormControl><Input placeholder="https://youtube.com/watch?v=..." {...field} value={field.value ?? ''} /></FormControl>
                    <Button type="button" variant="ghost" size="icon" onClick={() => form.setValue('trailer_url', '', {shouldValidate: true, shouldDirty: true})} className={!field.value ? 'invisible' : ''}>
                        <X className="h-4 w-4" />
                    </Button>
                </div>
                <FormDescription>Normál vagy beágyazott YouTube link.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <FormField
              control={form.control}
              name="year"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Év</FormLabel>
                  <FormControl><Input placeholder="pl. 2023 vagy 2013-2020" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="duration"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Időtartam</FormLabel>
                  <FormControl><Input placeholder="pl. 135 vagy 2 Évad" {...field} /></FormControl>
                  <FormDescription>Film esetén percben. Sorozat esetén leíró szöveg (pl. 2 Évad).</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
        </div>

        <FormField
          control={form.control}
          name="genres"
          render={() => (
            <FormItem>
              <FormLabel>Műfajok</FormLabel>
                <div className="flex flex-wrap gap-2">
                    {allGenres.map((genre) => {
                        const isSelected = form.watch('genres')?.includes(genre);
                        return (
                            <Button
                                type="button"
                                variant={isSelected ? 'secondary' : 'outline'}
                                key={genre}
                                onClick={() => {
                                    const currentGenres = form.getValues('genres') || [];
                                    const newGenres = currentGenres.includes(genre)
                                        ? currentGenres.filter((g) => g !== genre)
                                        : [...currentGenres, genre];
                                    form.setValue('genres', newGenres, { shouldDirty: true, shouldValidate: true });
                                }}
                            >
                                {genre}
                            </Button>
                        );
                    })}
                </div>
              <FormMessage />
            </FormItem>
          )}
        />
        
         <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
             <FormField
                control={form.control}
                name="age_rating"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Korhatár</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger><SelectValue placeholder="Válasszon korhatárt" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        {ageRatings.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
             />
             <FormField
                control={form.control}
                name="quality"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Minőség</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger><SelectValue placeholder="Válasszon minőséget" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        {qualities.map(q => <SelectItem key={q} value={q}>{q}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
                />
             <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Típus</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger><SelectValue placeholder="Válasszon típust" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        {types.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
             />
         </div>
         
         <FormField
            control={form.control}
            name="is_featured"
            render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                        <FormLabel className="text-base">Kiemelt tartalom</FormLabel>
                        <FormDescription>
                            Megjelenik a főoldalon, a kiemelt szekcióban.
                        </FormDescription>
                    </div>
                    <FormControl>
                        <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        />
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )}
        />

        <Button type="submit" className="w-full" size="lg">
          {movieToEdit ? 'Film frissítése' : 'Film hozzáadása'}
        </Button>
      </form>
    </Form>
  );
}
