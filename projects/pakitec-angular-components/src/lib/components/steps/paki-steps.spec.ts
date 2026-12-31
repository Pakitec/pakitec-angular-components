import { TestBed } from '@angular/core/testing';
import { PakiSteps } from './paki-steps';

describe('PakiSteps', () => {
  it('rotula a lista e marca o passo atual e os concluídos, sem itens focáveis', () => {
    const fixture = TestBed.createComponent(PakiSteps);
    fixture.componentRef.setInput('steps', ['Apresentação', 'Empresa', 'Usuário']);
    fixture.componentRef.setInput('current', 2);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const items = host.querySelectorAll('li');
    expect(host.querySelector('ol')?.getAttribute('aria-label')).toBe('Etapa 2 de 3');
    expect(items[0].classList).toContain('done');
    expect(items[1].getAttribute('aria-current')).toBe('step');
    expect(items[2].hasAttribute('aria-current')).toBe(false);
    expect(host.querySelector('button, a, [tabindex]')).toBeNull();
  });
});
