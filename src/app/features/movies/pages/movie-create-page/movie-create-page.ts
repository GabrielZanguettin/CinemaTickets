import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';

import { MovieService } from '@app/services/movie.service';
import { AgeRating } from '@features/movies/enums/age-rating.enum';
import { CreateMovieDto } from '@features/movies/interfaces/create-movie-dto.interface';
import {
  ReactiveFormHandler,
  ReactiveFormValidators,
} from '@shared/forms/reactive-form.handler';
import { OnlyNumbersDirective } from '@shared/forms/directives/only-numbers.directive';
import { TrimOnBlurDirective } from '@shared/forms/directives/trim-on-blur.directive';
import { Select } from '@shared/components/select/select';
import { PrimaryButton } from '@shared/components/primary-button/primary-button';

type MovieFormKeys =
  | 'title'
  | 'synopsis'
  | 'duration'
  | 'genre'
  | 'ageRating'
  | 'posterFile';

@Component({
  selector: 'app-movie-create-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    OnlyNumbersDirective,
    TrimOnBlurDirective,
    Select,
    PrimaryButton,
  ],
  templateUrl: './movie-create-page.html',
  styleUrl: './movie-create-page.scss',
})
export class MovieCreatePage {
  private readonly fb = inject(FormBuilder);
  private readonly movieService = inject(MovieService);
  private readonly router = inject(Router);

  private readonly allowedPosterFileTypes = [
    'image/png',
    'image/jpeg',
    'image/webp',
    'image/gif',
    'image/svg+xml',
  ];

  public readonly movieForm: FormGroup = this.fb.group({
    title: ['', [Validators.required, ReactiveFormValidators.noWhitespace()]],
    synopsis: ['', [Validators.required, ReactiveFormValidators.noWhitespace()]],
    duration: ['', [Validators.required, ReactiveFormValidators.noWhitespace()]],
    genre: ['', [Validators.required, ReactiveFormValidators.noWhitespace()]],
    ageRating: [null, [Validators.required]],
    posterFile: [null, Validators.required],
  });

  public readonly ageRatingOptions = [
    { label: 'Livre', value: AgeRating.Free },
    { label: '10 anos', value: AgeRating.Ten },
    { label: '12 anos', value: AgeRating.Twelve },
    { label: '14 anos', value: AgeRating.Fourteen },
    { label: '16 anos', value: AgeRating.Sixteen },
    { label: '18 anos', value: AgeRating.Eighteen },
  ];

  public readonly formHandler = new ReactiveFormHandler<MovieFormKeys>(
    this.movieForm,
  );

  public readonly isSubmitting = signal(false);
  public readonly submitError = signal<string | null>(null);
  public readonly posterFileName = signal<string | null>(null);
  public readonly isDraggingMoviePosterFile = signal(false);

  public onMoviePosterFileSelected(event: Event): void {
    const input = event.target;

    if (!(input instanceof HTMLInputElement)) {
      return;
    }

    const file = input.files?.[0];

    this.setPosterFile(file);
  }

  public onMoviePosterFileDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDraggingMoviePosterFile.set(true);
  }

  public onMoviePosterFileDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDraggingMoviePosterFile.set(false);
  }

  public onMoviePosterFileDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDraggingMoviePosterFile.set(false);

    const file = event.dataTransfer?.files?.[0];

    this.setPosterFile(file);
  }

  public onSubmit(): void {
    if (this.isSubmitting()) {
      return;
    }

    if (!this.formHandler.isValidAfterSubmit()) {
      return;
    }

    const formValue = this.movieForm.getRawValue();

    const posterFile = formValue.posterFile instanceof File
      ? formValue.posterFile
      : null;

    const dto: CreateMovieDto = {
      title: formValue.title,
      synopsis: formValue.synopsis,
      durationInMinutes: Number(formValue.duration),
      genre: formValue.genre,
      ageRating: formValue.ageRating,
      posterFile,
    };

    this.isSubmitting.set(true);
    this.submitError.set(null);

    this.movieService.createMovie(dto)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: () => {
          void this.router.navigate(['/']);
        },
        error: (error: unknown) => {
          this.submitError.set('Não foi possível criar o filme.');
          console.error('Erro ao criar filme:', error);
        },
      });
  }

  private setPosterFile(file?: File): void {
    const control = this.movieForm.controls['posterFile'];

    if (!file) {
      control.setValue(null);
      control.markAsDirty();
      control.markAsTouched();
      control.updateValueAndValidity();
      this.posterFileName.set(null);
      return;
    }

    if (!this.isValidPosterFile(file)) {
      control.setValue(null);
      control.setErrors({ invalidFileType: true });
      control.markAsDirty();
      control.markAsTouched();
      this.posterFileName.set(null);
      return;
    }

    control.setValue(file);
    control.setErrors(null);
    control.markAsDirty();
    control.markAsTouched();
    control.updateValueAndValidity();
    this.posterFileName.set(file.name);
  }

  private isValidPosterFile(file: File): boolean {
    return this.allowedPosterFileTypes.includes(file.type);
  }
}
