import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  input,
} from '@angular/core';

type PrimaryButtonSize = 'default' | 'compact' | 'large';
type PrimaryButtonType = 'button' | 'submit' | 'reset';

@Component({
  selector: 'app-primary-button',
  templateUrl: './primary-button.html',
  styleUrl: './primary-button.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.primary-button-host-full-width]': 'fullWidth()',
  },
})
export class PrimaryButton {
  readonly type = input<PrimaryButtonType>('button');
  readonly size = input<PrimaryButtonSize>('default');

  readonly fullWidth = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
}