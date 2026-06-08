import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, RouterLink } from '@angular/router';
import { MovieService } from '@app/services/movie.service';
import {
  GetMovieDetailsResponse,
  MovieSessionResponse,
} from '@features/movies/interfaces/get-movie-details-response.interface';
import { AgeRatingBadge } from '@shared/components/age-rating-badge/age-rating-badge';
import { ErrorMessage } from '@shared/components/error-message/error-message';
import { Loading } from '@shared/components/loading/loading';
import { MoviePoster, MoviePosterConfig } from '@shared/components/movie-poster/movie-poster';
import { SuccessResponse } from '@shared/interfaces/api/success-response.interface';
import { DateTimeFormatter } from '@shared/utils/date-time.formatter';
import { catchError, EMPTY, map, Observable, switchMap } from 'rxjs';
import { MovieSessionStatus } from '../../enums/movie-session-status.enum';

interface MovieSessionGroupView {
  key: string;
  dateLabel: string;
  cinemaName: string;
  sessions: MovieSessionView[];
}

interface MovieSessionView {
  id: string;
  time: string;
  roomName: string;
}

@Component({
  selector: 'app-movie-detail-page',
  imports: [AgeRatingBadge, ErrorMessage, Loading, RouterLink, MoviePoster],
  templateUrl: './movie-detail-page.html',
  styleUrl: './movie-detail-page.scss',
})
export class MovieDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly movieService = inject(MovieService);
  private readonly destroyRef = inject(DestroyRef);

  public readonly movieDetails = signal<GetMovieDetailsResponse | null>(null);
  public readonly isLoading = signal(true);
  public readonly loadError = signal<string | null>(null);

  public readonly moviePosterConfig = computed<MoviePosterConfig>(() => ({
    posterUrl: this.movieDetails()?.posterUrl ?? null,
    iconWidth: 54,
    iconHeight: 54,
  }));

  public readonly sessionGroups = computed<MovieSessionGroupView[]>(() => {
    const movie = this.movieDetails();

    if (movie === null) {
      return [];
    }

    return this.toSessionGroups(movie.sessions);
  });

  public ngOnInit(): void {
    this.watchMovieId();
  }

  private watchMovieId(): void {
    this.route.paramMap
      .pipe(
        map((paramMap) => this.getMovieId(paramMap)),
        switchMap((movieId) => this.loadDetails(movieId)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (response) => {
          this.setDetails(response.data);
        },
      });
  }

  private getMovieId(paramMap: ParamMap): string | null {
    const movieId = paramMap.get('movieId');

    if (movieId === null) {
      return null;
    }

    const normalizedMovieId = movieId.trim();

    if (normalizedMovieId.length === 0) {
      return null;
    }

    return normalizedMovieId;
  }

  private loadDetails(
    movieId: string | null,
  ): Observable<SuccessResponse<GetMovieDetailsResponse>> {
    if (movieId === null) {
      this.setMissingMovieId();

      return EMPTY;
    }

    this.setLoading();

    return this.movieService.getMovieDetails(movieId).pipe(
      catchError((error: unknown) => {
        this.setLoadError(error);

        return EMPTY;
      }),
    );
  }

  private setLoading(): void {
    this.movieDetails.set(null);
    this.isLoading.set(true);
    this.loadError.set(null);
  }

  private setDetails(movieDetails: GetMovieDetailsResponse | null): void {
    if (movieDetails === null) {
      this.setEmptyDetails();

      return;
    }

    this.movieDetails.set(movieDetails);
    this.isLoading.set(false);
    this.loadError.set(null);
  }

  private toSessionGroups(sessions: MovieSessionResponse[]): MovieSessionGroupView[] {
    const groups = new Map<string, MovieSessionGroupView>();
    const scheduledSessions = this.getScheduledSessions(sessions);

    for (const session of scheduledSessions) {
      const groupKey = this.getSessionGroupKey(session);
      const existingGroup = groups.get(groupKey);
      const sessionView = this.toSessionView(session);

      if (existingGroup !== undefined) {
        existingGroup.sessions.push(sessionView);

        continue;
      }

      groups.set(groupKey, {
        key: groupKey,
        dateLabel: DateTimeFormatter.formatDayMonthWithWeekday(session.startsAt),
        cinemaName: session.cinemaName,
        sessions: [sessionView],
      });
    }

    return Array.from(groups.values());
  }

  private getScheduledSessions(sessions: MovieSessionResponse[]): MovieSessionResponse[] {
    return [...sessions]
      .filter((session) => session.status === MovieSessionStatus.Scheduled)
      .sort((firstSession, secondSession) => this.compareByStartDate(firstSession, secondSession));
  }

  private getSessionGroupKey(session: MovieSessionResponse): string {
    const dateKey = DateTimeFormatter.getDateKey(session.startsAt);

    return `${dateKey}-${session.cinemaId}`;
  }

  private toSessionView(session: MovieSessionResponse): MovieSessionView {
    return {
      id: session.id,
      time: DateTimeFormatter.formatTime(session.startsAt),
      roomName: session.roomName,
    };
  }

  private compareByStartDate(
    firstSession: MovieSessionResponse,
    secondSession: MovieSessionResponse,
  ): number {
    return new Date(firstSession.startsAt).getTime() - new Date(secondSession.startsAt).getTime();
  }

  private setMissingMovieId(): void {
    this.movieDetails.set(null);
    this.isLoading.set(false);
    this.loadError.set('Filme não encontrado na URL.');

    console.error('movieId não encontrado na URL.');
  }

  private setEmptyDetails(): void {
    this.movieDetails.set(null);
    this.isLoading.set(false);
    this.loadError.set('Detalhes do filme não encontrados.');
  }

  private setLoadError(error: unknown): void {
    this.movieDetails.set(null);
    this.isLoading.set(false);
    this.loadError.set('Não foi possível carregar os detalhes do filme.');

    console.error('Erro ao carregar detalhes do filme:', error);
  }
}
