import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  forwardRef,
  input,
  model,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

/**
 * Caixa de seleção nativa com rótulo clicável. O nome acessível vem de `label`
 * ou do conteúdo projetado (por exemplo, um selo). Informe um dos dois.
 * Funciona com `[(checked)]`, `ngModel` e formulários reativos.
 */
@Component({
  selector: 'paki-checkbox',
  template: `<label
    ><input
      type="checkbox"
      [checked]="checked()"
      [disabled]="isDisabled()"
      (change)="update($event)"
      (blur)="touch()"
    /><span>{{ label() }}<ng-content /></span
  ></label>`,
  styleUrl: './paki-checkbox.scss',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PakiCheckbox), multi: true },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PakiCheckbox implements ControlValueAccessor {
  readonly label = input('');
  readonly checked = model(false);
  readonly disabled = input(false, { transform: booleanAttribute });

  private readonly formDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  private onChange: (value: boolean) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(value: boolean | null): void {
    this.checked.set(!!value);
  }
  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }
  protected update(event: Event): void {
    // O evento nativo "change" subiria até o hospedeiro e se confundiria com `checkedChange`.
    event.stopPropagation();
    const checked = (event.target as HTMLInputElement).checked;
    this.checked.set(checked);
    this.onChange(checked);
  }
  protected touch(): void {
    this.onTouched();
  }
}
