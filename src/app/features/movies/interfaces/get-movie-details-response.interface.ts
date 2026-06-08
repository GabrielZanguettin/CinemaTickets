import { AgeRating } from '@features/movies/enums/age-rating.enum';
import { MovieSessionStatus } from '@features/movies/enums/movie-session-status.enum';

export interface MovieSessionResponse {
  id: string;
  cinemaId: string;
  cinemaName: string;
  roomId: string;
  roomName: string;
  startsAt: string;
  fullPrice: number;
  status: MovieSessionStatus;
}

export interface GetMovieDetailsResponse {
  id: string;
  title: string;
  synopsis: string;
  durationInMinutes: number;
  genre: string;
  ageRating: AgeRating;
  posterUrl: string | null;
  isActive: boolean;
  sessions: MovieSessionResponse[];
}
