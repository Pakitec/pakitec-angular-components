import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PakiCheckbox } from './paki-checkbox';

@Component({
  imports: [PakiCheckbox, ReactiveFormsModule],
  template: `<paki-checkbox label="Salvar e-mail?" [formControl]="control" />
    <paki-checkbox><em>Reforço</em></paki-checkbox>`,
})
class Host {
  readonly control = new FormControl(true, { nonNullable: true });
}

describe('PakiCheckbox', () => {
  function create() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const [first, second] = fixture.nativeElement.querySelectorAll('input') as HTMLInputElement[];
    return { fixture, first, second, control: fixture.componentInstance.control };
  }

  it('nomeia a caixa pelo rótulo ou pelo conteúdo projetado', () => {
    const { first, second } = create();
    expect(first.labels?.[0].textContent?.trim()).toBe('Salvar e-mail?');
    expect(second.labels?.[0].textContent?.trim()).toBe('Reforço');
  });

  it('sincroniza o valor e o estado tocado com o formulário', () => {
    const { first, control } = create();
    expect(first.checked).toBe(true);
    // A barra de espaço em uma caixa nativa dispara o mesmo clique.
    first.click();
    expect(control.value).toBe(false);
    first.dispatchEvent(new Event('blur'));
    expect(control.touched).toBe(true);
  });

  it('sai da ordem de tabulação quando desabilitada', () => {
    const { fixture, first, control } = create();
    control.disable();
    fixture.detectChanges();
    expect(first.disabled).toBe(true);
  });
});
