import {
  ChangeDetectionStrategy,
  Component,
  HostAttributeToken,
  booleanAttribute,
  inject,
  input,
} from '@angular/core';
import { PakiIcon, PakiIconName } from '../icon/paki-icon';

/**
 * Botão ou link só com ícone. `label` é obrigatório: vira o nome acessível e a dica (`title`).
 * Um `<button>` sem `type` recebe `type="button"`, para não enviar formulários por engano.
 */
@Component({
  selector: 'button[pakiIconButton], a[pakiIconButton]',
  imports: [PakiIcon],
  template: '<paki-icon [name]="icon()" /><ng-content />',
  styleUrl: './paki-icon-button.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.type]': 'type',
    '[attr.aria-label]': 'label()',
    '[attr.title]': 'label()',
    '[class.paki-icon-button--bordered]': 'bordered()',
  },
})
export class PakiIconButton {
  readonly icon = input.required<PakiIconName>();
  readonly label = input.required<string>();
  readonly bordered = input(false, { transform: booleanAttribute });

  protected readonly type: string | null;

  constructor() {
    const declared = inject(new HostAttributeToken('type'), { optional: true });
    const isLink = inject(new HostAttributeToken('href'), { optional: true }) !== null;
    this.type = declared ?? (isLink ? null : 'button');
  }
}
