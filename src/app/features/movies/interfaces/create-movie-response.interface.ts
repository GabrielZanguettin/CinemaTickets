import { AgeRating } from '../enums/age-rating.enum';

export interface CreateMovieResponse {
    id: string;
    createdAt: string;
    updatedAt: string | null;
    title: string;
    synopsis: string;
    durationInMinutes: number;
    genre: string;
    ageRating: AgeRating;
    isActive: boolean;
}
