import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrderReviewPage } from './order-review-page';

describe('OrderReviewPage', () => {
  let component: OrderReviewPage;
  let fixture: ComponentFixture<OrderReviewPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderReviewPage],
    }).compileComponents();

    fixture = TestBed.createComponent(OrderReviewPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
