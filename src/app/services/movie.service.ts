import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { CreateMovieDto } from '@features/movies/interfaces/create-movie-dto.interface';
import { CreateMovieResponse } from '@features/movies/interfaces/create-movie-response.interface';
import { GetMovieDetailsResponse } from '@features/movies/interfaces/get-movie-details-response.interface';
import { GetMoviesResponse } from '@features/movies/interfaces/get-movies-response.interface';
import { SuccessResponse } from '@shared/interfaces/api/success-response.interface';
import { PaginatedResponse } from '@shared/interfaces/pagination/paginated-response.interface';
import { MovieQueryDto } from '@features/movies/interfaces/movie-query-dto.interface';
import { environment } from '@environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class MovieService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${environment.apiUrl}/api/movies`;

  public getMovies(
    query?: MovieQueryDto,
  ): Observable<SuccessResponse<PaginatedResponse<GetMoviesResponse>>> {
    const params = this.buildQueryParams(query);

    return this.http.get<SuccessResponse<PaginatedResponse<GetMoviesResponse>>>(this.endpoint, {
      params,
    });
  }

  public createMovie(dto: CreateMovieDto): Observable<SuccessResponse<CreateMovieResponse>> {
    const formData = new FormData();

    formData.append('Title', dto.title);
    formData.append('Synopsis', dto.synopsis);
    formData.append('DurationInMinutes', String(dto.durationInMinutes));
    formData.append('Genre', dto.genre);
    formData.append('AgeRating', String(dto.ageRating));

    if (dto.posterFile) {
      formData.append('PosterFile', dto.posterFile, dto.posterFile.name);
    }

    return this.http.post<SuccessResponse<CreateMovieResponse>>(this.endpoint, formData);
  }

  public getMovieDetails(movieId: string): Observable<SuccessResponse<GetMovieDetailsResponse>> {
    return this.http.get<SuccessResponse<GetMovieDetailsResponse>>(`${this.endpoint}/${movieId}`);
  }

  private buildQueryParams(query?: MovieQueryDto): HttpParams {
    let params = new HttpParams();

    if (!query) {
      return params;
    }

    if (query.page !== undefined) {
      params = params.set('page', query.page);
    }

    if (query.pageSize !== undefined) {
      params = params.set('pageSize', query.pageSize);
    }

    if (query.order !== undefined) {
      params = params.set('order', query.order);
    }

    if (query.search) {
      params = params.set('search', query.search);
    }

    return params;
  }
}
