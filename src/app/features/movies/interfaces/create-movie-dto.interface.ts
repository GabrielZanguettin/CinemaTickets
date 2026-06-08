import { AgeRating } from '@features/movies/enums/age-rating.enum';

export interface CreateMovieDto {
  title: string;
  synopsis: string;
  durationInMinutes: number;
  genre: string;
  ageRating: AgeRating;
  posterFile?: File | null;
}
