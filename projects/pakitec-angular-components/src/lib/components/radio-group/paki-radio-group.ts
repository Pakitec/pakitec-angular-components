import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { PakiRadioControl } from './paki-radio-control';

export interface PakiRadioOption<T = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

/**
 * Grupo de radios nativos em um `fieldset`. As setas trocam a opção e o Tab entra e sai do grupo.
 * Funciona com `[(value)]`, `ngModel` e formulários reativos.
 */
@Component({
  selector: 'paki-radio-group',
  templateUrl: './paki-radio-group.html',
  styleUrl: './paki-radio-group.scss',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PakiRadioGroup), multi: true },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PakiRadioGroup<T = string> extends PakiRadioControl<T> {
  readonly options = input.required<readonly PakiRadioOption<T>[]>();
}
