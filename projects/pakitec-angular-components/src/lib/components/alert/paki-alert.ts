import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';
import { PakiIcon, PakiIconName } from '../icon/paki-icon';

export type PakiAlertVariant = 'info' | 'success' | 'warning' | 'error';

/**
 * Aviso em linha com ícone. A variação `error` usa `role="alert"`; as demais, `role="status"`.
 * Use `silent` quando o contexto já anuncia o texto, como dentro de um diálogo.
 */
@Component({
  selector: 'paki-alert',
  imports: [PakiIcon],
  template: '<paki-icon [name]="resolvedIcon()" /><div><ng-content /></div>',
  styleUrl: './paki-alert.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': '"paki-alert--" + variant()',
    '[attr.role]': 'role()',
  },
})
export class PakiAlert {
  readonly variant = input<PakiAlertVariant>('info');
  /** Substitui o ícone padrão: `ok` em `success` e `alerta` nas demais. */
  readonly icon = input<PakiIconName | null>(null);
  readonly silent = input(false, { transform: booleanAttribute });

  protected readonly resolvedIcon = computed<PakiIconName>(
    () => this.icon() ?? (this.variant() === 'success' ? 'ok' : 'alerta'),
  );
  protected readonly role = computed(() => {
    if (this.silent()) return null;
    return this.variant() === 'error' ? 'alert' : 'status';
  });
}
