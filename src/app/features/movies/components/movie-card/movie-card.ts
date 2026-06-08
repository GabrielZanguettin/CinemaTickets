import { Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { GetMoviesResponse } from '@features/movies/interfaces/get-movies-response.interface';
import { AgeRatingBadge } from '@shared/components/age-rating-badge/age-rating-badge';
import { MoviePoster, MoviePosterConfig } from '@shared/components/movie-poster/movie-poster';
import { PrimaryButton } from '@shared/components/primary-button/primary-button';

@Component({
  selector: 'app-movie-card',
  imports: [AgeRatingBadge, PrimaryButton, MoviePoster],
  templateUrl: './movie-card.html',
  styleUrl: './movie-card.scss',
})
export class MovieCard {
  public readonly movie = input.required<GetMoviesResponse>();

  public readonly posterConfig = computed<MoviePosterConfig>(() => ({
    posterUrl: this.movie().posterUrl,
    iconWidth: 54,
    iconHeight: 54,
  }));

  private readonly router = inject(Router);

  public goToMovieSessions(): void {
    void this.router.navigate(['/movies', this.movie().id]);
  }
}
