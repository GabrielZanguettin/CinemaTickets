import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-message',
  imports: [],
  templateUrl: './empty-message.html',
  styleUrl: './empty-message.scss',
})
export class EmptyMessage {
  public readonly message = input.required<string>();
}
