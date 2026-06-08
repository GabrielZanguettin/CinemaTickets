import { AgeRating } from '@features/movies/enums/age-rating.enum';

export interface GetMoviesResponse {
  id: string;
  createdAt: string;
  updatedAt: string | null;
  title: string;
  synopsis: string;
  durationInMinutes: number;
  genre: string;
  ageRating: AgeRating;
  posterUrl: string | null;
  isActive: boolean;
}
