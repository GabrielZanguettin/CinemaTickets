import { Component, computed, input } from '@angular/core';

export interface MoviePosterConfig {
  posterUrl: string | null;
  iconWidth: number | string;
  iconHeight: number | string;
}

const DEFAULT_MOVIE_POSTER_CONFIG: MoviePosterConfig = {
  posterUrl: null,
  iconWidth: 54,
  iconHeight: 54,
};

@Component({
  selector: 'app-movie-poster',
  templateUrl: './movie-poster.html',
  styleUrl: './movie-poster.scss',
})
export class MoviePoster {
  public readonly config = input<Partial<MoviePosterConfig>>({});

  public readonly posterConfig = computed<MoviePosterConfig>(() => ({
    ...DEFAULT_MOVIE_POSTER_CONFIG,
    ...this.config(),
  }));

  public posterBg(posterUrl: string): string {
    return `url("${posterUrl}")`;
  }
}