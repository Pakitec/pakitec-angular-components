import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/**
 * Carrega o estilo da `PakiStarBorder` só quando a diretiva é usada. Uso interno, fora da
 * API pública. O `span` decorativo é o próprio host.
 */
@Component({
  selector: 'paki-star-border-styles',
  template: '',
  styleUrl: './paki-star-border-styles.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PakiStarBorderStyles {}
