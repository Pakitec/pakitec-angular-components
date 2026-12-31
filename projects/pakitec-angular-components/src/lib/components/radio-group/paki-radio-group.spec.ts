import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PakiRadioGroup } from './paki-radio-group';

@Component({
  imports: [PakiRadioGroup, ReactiveFormsModule],
  template: `<paki-radio-group legend="Forma de pagamento" [options]="options" [formControl]="control" />
    <paki-radio-group legend="Outro grupo" [options]="options" />`,
})
class Host {
  readonly options = [
    { value: 'CARD', label: 'Cartão' },
    { value: 'PIX', label: 'Pix' },
  ];
  readonly control = new FormControl('CARD');
}

describe('PakiRadioGroup', () => {
  function create() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const radios = [...fixture.nativeElement.querySelectorAll('input')] as HTMLInputElement[];
    return { fixture, radios, control: fixture.componentInstance.control };
  }

  it('nomeia o grupo pela legenda e cada opção pelo rótulo', () => {
    const { fixture, radios } = create();
    expect(fixture.nativeElement.querySelector('legend').textContent).toBe('Forma de pagamento');
    expect(radios[1].labels?.[0].textContent?.trim()).toBe('Pix');
  });

  // As setas vêm do navegador e dependem de radios nativos com o mesmo `name`.
  it('agrupa os radios por um name exclusivo de cada instância', () => {
    const { radios } = create();
    expect(radios[0].name).toBe(radios[1].name);
    expect(radios[2].name).not.toBe(radios[0].name);
  });

  it('sincroniza o valor com o formulário', () => {
    const { radios, control } = create();
    expect(radios[0].checked).toBe(true);
    radios[1].click();
    expect(control.value).toBe('PIX');
  });

  it('desabilita o grupo pelo formulário', () => {
    const { fixture, control } = create();
    control.disable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('fieldset').disabled).toBe(true);
  });
});
