import { ChangeDetectionStrategy, Component, input } from '@angular/core';
/** `primary` usa a cor de destaque; `outline` é a neutra com borda e fundo transparente. */
export type PakiBadgeTone =
  | 'neutral'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'primary'
  | 'outline';
@Component({
  selector: 'paki-badge',
  template: '<ng-content />',
  styleUrl: './paki-badge.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': '"paki-badge--" + tone()' },
})
export class PakiBadge {
  readonly tone = input<PakiBadgeTone>('neutral');
}
