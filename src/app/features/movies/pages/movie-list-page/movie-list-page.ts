import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MovieService } from '@app/services/movie.service';
import { MovieCard } from '@features/movies/components/movie-card/movie-card';
import { GetMoviesResponse } from '@features/movies/interfaces/get-movies-response.interface';
import { EmptyMessage } from '@shared/components/empty-message/empty-message';
import { ErrorMessage } from '@shared/components/error-message/error-message';
import { Loading } from '@shared/components/loading/loading';
import {
  catchError,
  debounce,
  distinctUntilChanged,
  EMPTY,
  map,
  Subject,
  switchMap,
  tap,
  timer,
} from 'rxjs';

interface MovieSearchChange {
  search: string;
  immediate: boolean;
}

@Component({
  selector: 'app-movie-list-page',
  imports: [MovieCard, Loading, ErrorMessage, EmptyMessage],
  templateUrl: './movie-list-page.html',
  styleUrl: './movie-list-page.scss',
})
export class MovieListPage implements OnInit {
  private readonly movieService = inject(MovieService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchChanges = new Subject<MovieSearchChange>();

  private readonly page = 1;
  private readonly pageSize = 20;
  private readonly searchDebounceMs = 400;

  public readonly movies = signal<GetMoviesResponse[]>([]);
  public readonly isLoading = signal(true);
  public readonly loadError = signal<string | null>(null);
  public readonly searchTerm = signal('');
  public readonly appliedSearchTerm = signal('');

  public readonly emptyMoviesMessage = computed(() => {
    const search = this.appliedSearchTerm();

    if (search) {
      return `Nenhum filme encontrado para "${search}".`;
    }

    return 'Nenhum filme em cartaz no momento.';
  });

  public ngOnInit(): void {
    this.watchSearchChanges();
    this.emitSearch('', true);
  }

  public onSearchInput(search: string): void {
    this.searchTerm.set(search);
    this.emitSearch(search, false);
  }

  public onSearchSubmit(): void {
    this.emitSearch(this.searchTerm(), true);
  }

  private watchSearchChanges(): void {
    this.searchChanges
      .pipe(
        map((change) => this.toSearchChange(change)),
        debounce((change) => this.getDebounce(change)),
        distinctUntilChanged((previous, current) => previous.search === current.search),
        tap({
          next: (change) => this.setSearchLoading(change.search),
        }),
        switchMap((change) => this.loadMovies(change.search)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (response) => {
          this.setMovies(response.data?.items ?? []);
        },
      });
  }

  private loadMovies(search: string) {
    return this.movieService
      .getMovies({
        page: this.page,
        pageSize: this.pageSize,
        search: search || undefined,
      })
      .pipe(
        catchError((error: unknown) => {
          this.setLoadError(error);

          return EMPTY;
        }),
      );
  }

  private emitSearch(search: string, immediate: boolean): void {
    this.searchChanges.next({ search, immediate });
  }

  private toSearchChange(change: MovieSearchChange): MovieSearchChange {
    return {
      ...change,
      search: this.normalizeSearch(change.search),
    };
  }

  private normalizeSearch(search: string): string {
    return search.trim().slice(0, 100);
  }

  private getDebounce(change: MovieSearchChange) {
    if (change.immediate) {
      return timer(0);
    }

    return timer(this.searchDebounceMs);
  }

  private setSearchLoading(search: string): void {
    this.setAppliedSearch(search);
    this.setLoading();
  }

  private setAppliedSearch(search: string): void {
    this.appliedSearchTerm.set(search);
  }

  private setLoading(): void {
    this.isLoading.set(true);
    this.loadError.set(null);
  }

  private setMovies(movies: GetMoviesResponse[]): void {
    this.movies.set(movies);
    this.isLoading.set(false);
    this.loadError.set(null);
  }

  private setLoadError(error: unknown): void {
    this.movies.set([]);
    this.isLoading.set(false);
    this.loadError.set('Não foi possível carregar os filmes em cartaz.');

    console.error('Erro ao carregar filmes:', error);
  }
}