import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  output,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'paki-input',
  templateUrl: './paki-input.html',
  styleUrl: './paki-input.scss',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PakiInput), multi: true },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PakiInput implements ControlValueAccessor {
  /** Contador de instâncias para gerar ids únicos e estáveis. */
  private static instanceCounter = 0;

  readonly label = input('');
  readonly type = input<
    'text' | 'email' | 'password' | 'search' | 'number' | 'currency' | 'tel' | 'time'
  >('text');
  readonly placeholder = input('');
  readonly autocomplete = input('off');
  readonly hint = input('');
  readonly list = input('');
  /** Mensagem de erro inline. Quando preenchida, marca o campo como inválido. */
  readonly error = input('');
  /** Marca o campo como inválido mesmo sem mensagem de erro. */
  readonly invalid = input(false);
  /**
   * Máscara aplicada ao digitar. O controle recebe o texto já formatado.
   * `cnpj` aceita só dígitos; `cnpj-alphanumeric` também aceita letras e as converte para maiúsculas.
   * `card` usa o grupo 4-6-5 para cartões iniciados em 34 ou 37 e 4-4-4-4 para os demais.
   * `card-expiry` formata MM/AA. Nenhuma máscara valida o conteúdo.
   */
  readonly mask = input<
    'cep' | 'phone' | 'cpf' | 'cnpj' | 'cnpj-alphanumeric' | 'card' | 'card-expiry' | null
  >(null);
  /** Impede a edição, mas mantém o campo focável e o valor selecionável. */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Teclado virtual sugerido. Sem valor, o tipo e a máscara definem o teclado. */
  readonly inputmode = input<
    'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url' | null
  >(null);
  /**
   * Limite de caracteres, contando os separadores da máscara. Sem valor, a máscara define o limite.
   * Com `formControl` ou `ngModel`, o Angular também aplica o validador `maxlength`.
   */
  readonly maxlength = input<number | string | null>(null);

  /** Id numérico único desta instância. */
  private readonly instanceId = ++PakiInput.instanceCounter;
  /** Id da mensagem de erro; usado em `aria-describedby` quando há erro. */
  protected readonly errorId = `paki-input-error-${this.instanceId}`;
  /** Id do hint; usado em `aria-describedby` quando não há erro. */
  protected readonly hintId = `paki-input-hint-${this.instanceId}`;
  /** Indica se existe mensagem de erro preenchida. */
  protected readonly hasError = computed(() => this.error().length > 0);
  /** Regra única de invalidade: `invalid` explícito ou mensagem de erro não vazia. */
  protected readonly isInvalid = computed(() => this.invalid() || this.hasError());
  /** Associação acessível: aponta para a mensagem de erro ou para o hint. */
  protected readonly ariaDescribedBy = computed(() => {
    if (this.hasError()) return this.errorId;
    if (this.hint()) return this.hintId;
    return null;
  });
  protected readonly effectiveMask = computed(() => this.mask() ?? (this.label() === 'CPF' ? 'cpf' : this.label() === 'CNPJ' ? 'cnpj' : null));
  protected readonly effectiveInputMode = computed(() => {
    const explicit = this.inputmode();
    if (explicit) return explicit;
    if (this.type() === 'currency') return 'decimal';
    const mask = this.effectiveMask();
    // O CNPJ alfanumérico precisa do teclado com letras.
    return mask && mask !== 'cnpj-alphanumeric' ? 'numeric' : null;
  });
  protected readonly effectiveMaxLength = computed(() => {
    const explicit = this.maxlength();
    if (explicit !== null && explicit !== '') return explicit;
    switch (this.effectiveMask()) {
      case 'cep':
        return 9;
      case 'phone':
        return 15;
      case 'cpf':
        return 14;
      case 'cnpj':
      case 'cnpj-alphanumeric':
        return 18;
      case 'card':
        return this.isAmex(this.value()) ? 17 : 19;
      case 'card-expiry':
        return 5;
      default:
        return null;
    }
  });
  readonly blurred = output<void>();
  /** Exibe o controle de mostrar/ocultar em campos de senha. */
  readonly showPasswordToggle = input(true);
  protected readonly value = signal('');
  protected readonly disabled = signal(false);
  protected readonly passwordVisible = signal(false);

  private onChange: (value: string | number) => void = () => undefined;
  private onTouched: () => void = () => undefined;
  writeValue(value: string | number | null): void {
    this.value.set(this.type() === 'currency' ? this.formatCurrency(value) : this.formatValue(String(value ?? '')));
  }
  registerOnChange(fn: (value: string | number) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }
  protected update(event: Event): void {
    const element = event.target as HTMLInputElement;
    let value = element.value;
    if (this.type() === 'currency') {
      this.value.set(value);
      const parsed = this.parseCurrency(value);
      if (parsed !== null) this.onChange(parsed);
      return;
    }
    value = this.formatValue(value);
    this.value.set(value);
    // Se o texto formatado não muda, o binding não reescreve o campo e o caractere recusado fica visível.
    const mask = this.effectiveMask();
    if (mask === 'cnpj-alphanumeric' || mask === 'card' || mask === 'card-expiry') {
      element.value = value;
    }
    this.onChange(value);
  }
  protected touch(): void {
    if (this.type() === 'currency' && !this.readonly()) {
      const parsed = this.parseCurrency(this.value()) ?? 0;
      this.value.set(parsed.toFixed(2));
      this.onChange(parsed);
    }
    this.onTouched();
    this.blurred.emit();
  }
  protected togglePasswordVisibility(): void {
    this.passwordVisible.update((visible) => !visible);
  }
  private formatCep(value: string): string {
    const digits = value.replace(/\D/g, '').slice(0, 8);
    return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
  }
  private formatPhone(value: string): string {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 2) return digits ? `(${digits}` : '';
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    const split = digits.length === 11 ? 7 : 6;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, split)}-${digits.slice(split)}`;
  }
  private formatValue(value: string): string {
    if (this.effectiveMask() === 'cep') return this.formatCep(value);
    if (this.effectiveMask() === 'phone') return this.formatPhone(value);
    if (this.effectiveMask() === 'cpf') return this.formatCpf(value);
    if (this.effectiveMask() === 'cnpj') return this.formatCnpj(value);
    if (this.effectiveMask() === 'cnpj-alphanumeric') return this.formatAlphanumericCnpj(value);
    if (this.effectiveMask() === 'card') return this.formatCard(value);
    if (this.effectiveMask() === 'card-expiry') return this.formatCardExpiry(value);
    return value;
  }
  private formatAlphanumericCnpj(value: string): string {
    const chars = value.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 14);
    const separators: Record<number, string> = { 2: '.', 5: '.', 8: '/', 12: '-' };
    return [...chars].map((char, index) => (separators[index] ?? '') + char).join('');
  }
  private isAmex(value: string): boolean {
    return /^3[47]/.test(value);
  }
  private formatCard(value: string): string {
    const allDigits = value.replace(/\D/g, '');
    const amex = this.isAmex(allDigits);
    const digits = allDigits.slice(0, amex ? 15 : 16);
    const groups = amex
      ? [digits.slice(0, 4), digits.slice(4, 10), digits.slice(10)]
      : (digits.match(/.{1,4}/g) ?? []);
    return groups.filter(Boolean).join(' ');
  }
  private formatCardExpiry(value: string): string {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  }
  private formatCurrency(value: string | number | null): string {
    const parsed = typeof value === 'number' ? value : this.parseCurrency(String(value ?? ''));
    return Number.isFinite(parsed) ? Number(parsed).toFixed(2) : '0.00';
  }
  private parseCurrency(value: string): number | null {
    const cleaned = value.trim().replace(/[^\d,.-]/g, '');
    if (!cleaned) return 0;
    const normalized = cleaned.includes(',')
      ? cleaned.replace(/\./g, '').replace(',', '.')
      : cleaned;
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? Math.round((parsed + Number.EPSILON) * 100) / 100 : null;
  }
  private formatCpf(value: string): string {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    return digits
      .replace(/^(\d{3})(\d)/, '$1.$2')
      .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  }
  private formatCnpj(value: string): string {
    const digits = value.replace(/\D/g, '').slice(0, 14);
    return digits
      .replace(/^(\d{2})(\d)/, '$1.$2')
      .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d)/, '.$1/$2')
      .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
  }
}
