import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TicketSelectionPage } from './ticket-selection-page';

describe('TicketSelectionPage', () => {
  let component: TicketSelectionPage;
  let fixture: ComponentFixture<TicketSelectionPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TicketSelectionPage],
    }).compileComponents();

    fixture = TestBed.createComponent(TicketSelectionPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
