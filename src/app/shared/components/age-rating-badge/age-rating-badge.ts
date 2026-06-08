import { Component, input } from '@angular/core';
import { AgeRating } from '@features/movies/enums/age-rating.enum';

interface AgeRatingBadgeConfig {
  label: string;
  description: string;
  modifier: string;
}

const AGE_RATING_BADGE_CONFIG: Record<AgeRating, AgeRatingBadgeConfig> = {
  [AgeRating.Free]: {
    label: 'L',
    description: 'Livre para todos os públicos',
    modifier: 'free',
  },
  [AgeRating.Ten]: {
    label: '10',
    description: 'Não recomendado para menores de 10 anos',
    modifier: 'ten',
  },
  [AgeRating.Twelve]: {
    label: '12',
    description: 'Não recomendado para menores de 12 anos',
    modifier: 'twelve',
  },
  [AgeRating.Fourteen]: {
    label: '14',
    description: 'Não recomendado para menores de 14 anos',
    modifier: 'fourteen',
  },
  [AgeRating.Sixteen]: {
    label: '16',
    description: 'Não recomendado para menores de 16 anos',
    modifier: 'sixteen',
  },
  [AgeRating.Eighteen]: {
    label: '18',
    description: 'Não recomendado para menores de 18 anos',
    modifier: 'eighteen',
  },
};

@Component({
  selector: 'app-age-rating-badge',
  templateUrl: './age-rating-badge.html',
  styleUrl: './age-rating-badge.scss',
})
export class AgeRatingBadge {
  public readonly ageRating = input.required<AgeRating>();

  public get config(): AgeRatingBadgeConfig {
    return AGE_RATING_BADGE_CONFIG[this.ageRating()] ?? AGE_RATING_BADGE_CONFIG[AgeRating.Free];
  }

  public get badgeClass(): string {
    return `age-rating-badge age-rating-badge-${this.config.modifier}`;
  }
}
