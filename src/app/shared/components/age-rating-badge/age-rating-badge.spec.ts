import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AgeRatingBadge } from './age-rating-badge';

describe('AgeRatingBadge', () => {
  let component: AgeRatingBadge;
  let fixture: ComponentFixture<AgeRatingBadge>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AgeRatingBadge],
    }).compileComponents();

    fixture = TestBed.createComponent(AgeRatingBadge);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
