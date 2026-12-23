import {
  Directive,
  booleanAttribute,
  computed,
  input,
  model,
  signal,
} from '@angular/core';
import { ControlValueAccessor } from '@angular/forms';

let nextId = 0;

/** Estado comum dos grupos de radio: valor, desabilitação e integração com formulários. */
@Directive()
export abstract class PakiRadioControl<T> implements ControlValueAccessor {
  /** Texto da legenda, que nomeia o grupo. */
  readonly legend = input.required<string>();
  readonly value = model<T | null>(null);
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Atributo `name` dos radios. O padrão é único por instância. */
  readonly name = input(`paki-radio-${++nextId}`);

  private readonly formDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  private onChange: (value: T) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(value: T | null): void {
    this.value.set(value);
  }
  registerOnChange(fn: (value: T) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }
  protected select(event: Event, value: T): void {
    event.stopPropagation();
    this.value.set(value);
    this.onChange(value);
  }
  protected touch(): void {
    this.onTouched();
  }
}
