import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Indicador de espera. Com `label`, anuncia o texto aos leitores de tela.
 * Passe `label=""` quando um texto visível ao lado já informa a espera.
 */
@Component({
  selector: 'paki-spinner',
  template: `<i aria-hidden="true"></i>
    @if (label()) {
      <span>{{ label() }}</span>
    }`,
  styleUrl: './paki-spinner.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.role]': 'label() ? "status" : null',
    '[attr.aria-hidden]': 'label() ? null : "true"',
  },
})
export class PakiSpinner {
  readonly label = input('Carregando');
}
