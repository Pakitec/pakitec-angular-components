import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { PakiRadioControl } from '../radio-group/paki-radio-control';

export type PakiSwatchTone = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export interface PakiSwatchOption<T = string> {
  value: T;
  /** Nome da cor, exibido na amostra. A escolha nunca depende só da cor. */
  label: string;
  /** Cor do tema. Ignorada quando `color` está preenchido. */
  tone?: PakiSwatchTone;
  /** Cor CSS livre, por exemplo o hexadecimal gravado no cadastro. */
  color?: string;
  disabled?: boolean;
}

/**
 * Escolha de uma cor por amostras nomeadas. Usa radios nativos, com o mesmo teclado do
 * `paki-radio-group`. Funciona com `[(value)]`, `ngModel` e formulários reativos.
 */
@Component({
  selector: 'paki-swatch-picker',
  templateUrl: './paki-swatch-picker.html',
  styleUrl: './paki-swatch-picker.scss',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PakiSwatchPicker), multi: true },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PakiSwatchPicker<T = string> extends PakiRadioControl<T> {
  readonly options = input.required<readonly PakiSwatchOption<T>[]>();
}
