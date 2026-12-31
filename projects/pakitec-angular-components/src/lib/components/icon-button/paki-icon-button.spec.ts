import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PakiIconButton } from './paki-icon-button';

@Component({
  imports: [PakiIconButton],
  template: `<form>
    <button pakiIconButton icon="editar" label="Editar aluno" (click)="clicks = clicks + 1"></button>
    <button pakiIconButton icon="busca" label="Buscar" type="submit"></button>
    <a pakiIconButton icon="voltar" label="Voltar" href="/inicio"></a>
  </form>`,
})
class Host {
  clicks = 0;
}

describe('PakiIconButton', () => {
  function create() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const [edit, search] = fixture.nativeElement.querySelectorAll('button') as HTMLButtonElement[];
    const link = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
    return { fixture, edit, search, link };
  }

  it('dá nome acessível e dica a um botão só com ícone', () => {
    const { edit, link } = create();
    expect(edit.getAttribute('aria-label')).toBe('Editar aluno');
    expect(edit.getAttribute('title')).toBe('Editar aluno');
    expect(edit.querySelector('paki-icon')?.getAttribute('aria-hidden')).toBe('true');
    expect(link.getAttribute('aria-label')).toBe('Voltar');
  });

  it('define type="button" sem sobrescrever o declarado nem afetar links', () => {
    const { edit, search, link } = create();
    expect(edit.type).toBe('button');
    expect(search.type).toBe('submit');
    expect(link.hasAttribute('type')).toBe(false);
  });

  it('recebe foco e aciona pelo elemento nativo', () => {
    const { fixture, edit } = create();
    document.body.appendChild(fixture.nativeElement);
    edit.focus();
    expect(document.activeElement).toBe(edit);
    edit.click();
    expect(fixture.componentInstance.clicks).toBe(1);
    fixture.nativeElement.remove();
  });
});
