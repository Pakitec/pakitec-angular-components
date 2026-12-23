import { TestBed } from '@angular/core/testing';
import { PakiIcon } from './paki-icon';

describe('PakiIcon', () => {
  function create(inputs: Record<string, string>) {
    const fixture = TestBed.createComponent(PakiIcon);
    for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('desenha o ícone e fica oculto quando é decorativo', () => {
    const host = create({ name: 'editar' });
    expect(host.querySelector('svg path')?.namespaceURI).toBe('http://www.w3.org/2000/svg');
    expect(host.getAttribute('aria-hidden')).toBe('true');
    expect(host.hasAttribute('role')).toBe(false);
  });

  it('expõe o rótulo como imagem', () => {
    const host = create({ name: 'alerta', label: 'Atenção' });
    expect(host.getAttribute('role')).toBe('img');
    expect(host.getAttribute('aria-label')).toBe('Atenção');
    expect(host.hasAttribute('aria-hidden')).toBe(false);
  });

  it('não desenha nada para um nome fora do catálogo', () => {
    expect(create({ name: 'toString' }).querySelector('svg')?.childElementCount).toBe(0);
  });
});
