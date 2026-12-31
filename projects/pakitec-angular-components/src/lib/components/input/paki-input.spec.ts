import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { PakiInput } from './paki-input';

@Component({
  imports: [PakiInput, ReactiveFormsModule],
  template: '<paki-input label="Nome" [formControl]="control" />',
})
class Host {
  control = new FormControl('Amora');
}

@Component({
  imports: [PakiInput, ReactiveFormsModule],
  template: '<paki-input label="Senha" type="password" [formControl]="control" />',
})
class PasswordHost {
  control = new FormControl('Secret@123');
}

@Component({ imports: [PakiInput, ReactiveFormsModule], template: '<paki-input label="CEP" mask="cep" [formControl]="control" />' })
class CepHost { control = new FormControl(''); }

@Component({ imports: [PakiInput, ReactiveFormsModule], template: '<paki-input label="Telefone" mask="phone" [formControl]="control" />' })
class PhoneHost { control = new FormControl(''); }

@Component({ imports: [PakiInput, ReactiveFormsModule], template: '<paki-input label="CPF" [formControl]="control" />' })
class CpfHost { control = new FormControl('42831472814'); }

@Component({ imports: [PakiInput, ReactiveFormsModule], template: '<paki-input label="CNPJ" [formControl]="control" />' })
class CnpjHost { control = new FormControl('33748083000150'); }

@Component({ imports: [PakiInput, ReactiveFormsModule], template: '<paki-input label="Preço" type="currency" [formControl]="control" />' })
class CurrencyHost { control = new FormControl(35); }

@Component({
  imports: [PakiInput, ReactiveFormsModule],
  template: '<paki-input label="Nome" error="Campo obrigatório" />',
})
class ErrorHost {}

@Component({
  imports: [PakiInput, ReactiveFormsModule],
  template: '<paki-input label="Nome" [invalid]="true" />',
})
class InvalidNoErrorHost {}

@Component({
  imports: [PakiInput, ReactiveFormsModule],
  template: `
    <paki-input label="Nome" error="Erro primeiro" />
    <paki-input label="Nome" error="Erro segundo" />
  `,
})
class TwoInputsSameLabelHost {}

@Component({
  imports: [PakiInput, ReactiveFormsModule],
  template: '<paki-input label="Nome" [error]="errorMessage()" />',
})
class DynamicErrorHost {
  errorMessage = signal('Erro inicial');
}

@Component({
  imports: [PakiInput, ReactiveFormsModule],
  template: `<paki-input
    label="Campo"
    [type]="type()"
    [mask]="mask()"
    [inputmode]="inputmode()"
    [maxlength]="maxlength()"
    [readonly]="readonly()"
    [formControl]="control"
  />`,
})
class ConfigurableHost {
  type = signal<'text' | 'tel' | 'time' | 'currency'>('text');
  mask = signal<'cnpj' | 'cnpj-alphanumeric' | 'card' | 'card-expiry' | null>(null);
  inputmode = signal<'tel' | null>(null);
  maxlength = signal<number | null>(null);
  readonly = signal(false);
  control = new FormControl<string | number>('');
}

async function createConfigurable(setup: (host: ConfigurableHost) => void = () => undefined) {
  const fixture = TestBed.createComponent(ConfigurableHost);
  setup(fixture.componentInstance);
  fixture.detectChanges();
  await fixture.whenStable();
  const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
  const type = (value: string) => {
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  return { fixture, host: fixture.componentInstance, input, type };
}

describe('PakiInput - atributos e máscaras (TASK-006)', () => {
  it('mantém o campo editável, sem inputmode e sem maxlength por padrão', async () => {
    const { input } = await createConfigurable();
    expect(input.readOnly).toBe(false);
    expect(input.getAttribute('inputmode')).toBeNull();
    expect(input.getAttribute('maxlength')).toBeNull();
  });

  it('aplica readonly, inputmode e maxlength', async () => {
    const { input } = await createConfigurable((host) => {
      host.readonly.set(true);
      host.inputmode.set('tel');
      host.maxlength.set(6);
    });
    expect(input.readOnly).toBe(true);
    expect(input.getAttribute('inputmode')).toBe('tel');
    expect(input.getAttribute('maxlength')).toBe('6');
  });

  it('não altera o valor monetário no blur quando é somente leitura', async () => {
    const { host, input } = await createConfigurable((h) => {
      h.type.set('currency');
      h.readonly.set(true);
      h.control.setValue(10);
    });
    let emitted = 0;
    host.control.valueChanges.subscribe(() => emitted++);
    input.dispatchEvent(new Event('blur'));
    expect(emitted).toBe(0);
    expect(host.control.touched).toBe(true);
  });

  it.each(['tel', 'time'] as const)('aceita o tipo %s', async (kind) => {
    const { input } = await createConfigurable((host) => host.type.set(kind));
    expect(input.type).toBe(kind);
  });

  it('formata o CNPJ alfanumérico com letras maiúsculas e teclado de texto', async () => {
    const { host, input, type } = await createConfigurable((h) => h.mask.set('cnpj-alphanumeric'));
    type('12abc34501de35');
    expect(input.value).toBe('12.ABC.345/01DE-35');
    expect(host.control.value).toBe('12.ABC.345/01DE-35');
    expect(input.getAttribute('inputmode')).toBeNull();
    expect(input.getAttribute('maxlength')).toBe('18');
    type('12.ABC.345/01DE-35#9');
    expect(input.value).toBe('12.ABC.345/01DE-35');
  });

  it('formata o CNPJ alfanumérico recebido do controle', async () => {
    const { input } = await createConfigurable((host) => {
      host.mask.set('cnpj-alphanumeric');
      host.control.setValue('12ABC34501DE35');
    });
    expect(input.value).toBe('12.ABC.345/01DE-35');
  });

  it('mantém a máscara cnpj restrita a dígitos', async () => {
    const { input, type } = await createConfigurable((host) => host.mask.set('cnpj'));
    type('12ABC345000199');
    expect(input.value).toBe('12.345.000/199');
    expect(input.getAttribute('inputmode')).toBe('numeric');
  });

  it('formata o cartão em grupos de quatro e remove letras', async () => {
    const { host, input, type } = await createConfigurable((h) => h.mask.set('card'));
    type('41111111111111119999');
    expect(input.value).toBe('4111 1111 1111 1111');
    expect(host.control.value).toBe('4111 1111 1111 1111');
    expect(input.getAttribute('maxlength')).toBe('19');
    expect(input.getAttribute('inputmode')).toBe('numeric');
    type('4111 1111 1111 1111a');
    expect(input.value).toBe('4111 1111 1111 1111');
  });

  it('formata o cartão American Express em 4-6-5', async () => {
    const { input, type } = await createConfigurable((host) => host.mask.set('card'));
    type('3711111111111149');
    expect(input.value).toBe('3711 111111 11114');
    expect(input.getAttribute('maxlength')).toBe('17');
  });

  it('formata a validade do cartão em MM/AA', async () => {
    const { host, input, type } = await createConfigurable((h) => h.mask.set('card-expiry'));
    type('12');
    expect(input.value).toBe('12');
    type('12309');
    expect(input.value).toBe('12/30');
    expect(host.control.value).toBe('12/30');
    expect(input.getAttribute('maxlength')).toBe('5');
  });
});

describe('PakiInput', () => {
  it('works with reactive forms', async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    expect((fixture.nativeElement.querySelector('input') as HTMLInputElement).value).toBe('Amora');
  });

  it('shows and hides password values accessibly', async () => {
    await TestBed.configureTestingModule({ imports: [PasswordHost] }).compileComponents();
    const fixture = TestBed.createComponent(PasswordHost);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const toggle = fixture.nativeElement.querySelector('.password-toggle') as HTMLButtonElement;
    expect(input.type).toBe('password');
    expect(toggle.getAttribute('aria-label')).toBe('Mostrar senha');
    toggle.click();
    fixture.detectChanges();
    expect(input.type).toBe('text');
    expect(toggle.getAttribute('aria-label')).toBe('Ocultar senha');
  });

  it('formats CEP while typing', async () => {
    await TestBed.configureTestingModule({ imports: [CepHost] }).compileComponents();
    const fixture = TestBed.createComponent(CepHost); fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = '13233681'; input.dispatchEvent(new Event('input')); fixture.detectChanges();
    expect(input.value).toBe('13233-681');
    expect(fixture.componentInstance.control.value).toBe('13233-681');
  });

  it('formats Brazilian phone numbers while typing', async () => {
    await TestBed.configureTestingModule({ imports: [PhoneHost] }).compileComponents();
    const fixture = TestBed.createComponent(PhoneHost); fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = '119982151482'; input.dispatchEvent(new Event('input')); fixture.detectChanges();
    expect(input.value).toBe('(11) 99821-5148');
    expect(fixture.componentInstance.control.value).toBe('(11) 99821-5148');
  });

  it('formats CPF values', async () => {
    await TestBed.configureTestingModule({ imports: [CpfHost] }).compileComponents();
    const fixture = TestBed.createComponent(CpfHost); fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.value).toBe('428.314.728-14');
    input.value = '12345678901'; input.dispatchEvent(new Event('input')); fixture.detectChanges();
    expect(input.value).toBe('123.456.789-01');
  });

  it('formats CNPJ values', async () => {
    await TestBed.configureTestingModule({ imports: [CnpjHost] }).compileComponents();
    const fixture = TestBed.createComponent(CnpjHost); fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.value).toBe('33.748.083/0001-50');
    input.value = '12345678000199'; input.dispatchEvent(new Event('input')); fixture.detectChanges();
    expect(input.value).toBe('12.345.678/0001-99');
  });

  it('keeps monetary values numeric and displays two decimal places', async () => {
    await TestBed.configureTestingModule({ imports: [CurrencyHost] }).compileComponents();
    const fixture = TestBed.createComponent(CurrencyHost); fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.value).toBe('35.00');
    expect(input.inputMode).toBe('decimal');
    input.value = '42,5'; input.dispatchEvent(new Event('input')); input.dispatchEvent(new Event('blur')); fixture.detectChanges();
    expect(input.value).toBe('42.50');
    expect(fixture.componentInstance.control.value).toBe(42.5);
  });

  describe('estado de erro (TASK-010)', () => {
    it('error não vazio marca inválido, mostra borda e mensagem (AC-008)', async () => {
      await TestBed.configureTestingModule({ imports: [ErrorHost] }).compileComponents();
      const fixture = TestBed.createComponent(ErrorHost);
      fixture.detectChanges();

      const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
      const message = fixture.nativeElement.querySelector('small.error') as HTMLElement;

      // O seletor CSS [aria-invalid='true'] aplica a borda vermelha; o atributo valida a regra.
      expect(input.getAttribute('aria-invalid')).toBe('true');
      expect(message).toBeTruthy();
      expect(message.textContent).toBe('Campo obrigatório');
      expect(input.getAttribute('aria-describedby')).toBe(message.id);
    });

    it('invalid = true sem error mostra somente a borda, sem slot residual', async () => {
      await TestBed.configureTestingModule({ imports: [InvalidNoErrorHost] }).compileComponents();
      const fixture = TestBed.createComponent(InvalidNoErrorHost);
      fixture.detectChanges();

      const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;

      expect(input.getAttribute('aria-invalid')).toBe('true');
      expect(fixture.nativeElement.querySelector('small')).toBeNull();
    });

    it('aria-invalid="true" e aria-describedby aponta para o id real da mensagem (AC-010)', async () => {
      await TestBed.configureTestingModule({ imports: [ErrorHost] }).compileComponents();
      const fixture = TestBed.createComponent(ErrorHost);
      fixture.detectChanges();

      const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
      const message = fixture.nativeElement.querySelector('small.error') as HTMLElement;

      expect(message.id).toBeTruthy();
      expect(input.getAttribute('aria-invalid')).toBe('true');
      expect(input.getAttribute('aria-describedby')).toBe(message.id);
    });

    it('ids de duas instâncias com o mesmo label são distintos', async () => {
      await TestBed.configureTestingModule({ imports: [TwoInputsSameLabelHost] }).compileComponents();
      const fixture = TestBed.createComponent(TwoInputsSameLabelHost);
      fixture.detectChanges();

      const inputs = fixture.nativeElement.querySelectorAll('input');
      const messages = fixture.nativeElement.querySelectorAll('small.error');

      expect(messages.length).toBe(2);
      expect(messages[0].id).not.toBe(messages[1].id);
      expect(inputs[0].getAttribute('aria-describedby')).toBe(messages[0].id);
      expect(inputs[1].getAttribute('aria-describedby')).toBe(messages[1].id);
    });

    it('mensagem de texto acompanha o estado (AC-011)', async () => {
      await TestBed.configureTestingModule({ imports: [DynamicErrorHost] }).compileComponents();
      const fixture = TestBed.createComponent(DynamicErrorHost);
      fixture.detectChanges();

      const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
      const getMessage = () => fixture.nativeElement.querySelector('small.error') as HTMLElement | null;

      expect(getMessage()?.textContent).toBe('Erro inicial');
      expect(input.getAttribute('aria-describedby')).toBe(getMessage()?.id ?? '');

      fixture.componentInstance.errorMessage.set('Erro atualizado');
      fixture.detectChanges();
      expect(getMessage()?.textContent).toBe('Erro atualizado');

      fixture.componentInstance.errorMessage.set('');
      fixture.detectChanges();
      expect(getMessage()).toBeNull();
      expect(input.getAttribute('aria-describedby')).toBeNull();
    });
  });
});
