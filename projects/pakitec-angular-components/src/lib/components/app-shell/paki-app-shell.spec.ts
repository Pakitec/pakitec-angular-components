import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { PakiAppShell, PakiAppShellItem } from './paki-app-shell';

@Component({ template: '' })
class Page {}

@Component({
  imports: [PakiAppShell],
  template: `<paki-app-shell
    brand="Acme"
    brandRoute="/inicio"
    heading="Clientes"
    accountName="Loja"
    accountDetail="ana@acme.test"
    footnote="versão 1"
    [items]="items"
    (logout)="logouts = logouts + 1"
  >
    <button pakiShellActions id="action">Tema</button>
    <button pakiShellMenuFooter id="footer">Ajuda</button>
    <p id="body">Conteúdo</p>
  </paki-app-shell>`,
})
class Host {
  logouts = 0;
  items: PakiAppShellItem[] = [
    { label: 'Clientes', route: '/clientes', icon: 'usuario', activeRoutes: ['/importar'] },
    { group: 'Ajustes' },
    { divider: true },
    { label: 'Sobre', route: '/sobre' },
  ];
}

describe('PakiAppShell', () => {
  async function create() {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', component: Page }])],
    });
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const find = <T extends HTMLElement = HTMLElement>(selector: string) =>
      root.querySelector(selector) as T;
    const openButton = find('button[aria-label="Abrir menu"]');
    const closeButton = find('button[aria-label="Fechar menu"]');
    return { fixture, find, openButton, closeButton };
  }

  afterEach(() => document.body.replaceChildren());

  const escape = () =>
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

  it('renderiza marca, grupos, separador, conta e projeções', async () => {
    const { find } = await create();
    expect(find('.paki-app-shell__brand').textContent).toContain('Acme');
    expect(find('nav').getAttribute('aria-label')).toBe('Menu principal');
    expect(find('.paki-app-shell__group').textContent).toBe('Ajustes');
    expect(find('nav hr')).toBeTruthy();
    expect(find('.paki-app-shell__account').textContent).toContain('ana@acme.test');
    expect(find('.paki-app-shell__footnote').textContent).toBe('versão 1');
    expect(find('header h1').textContent).toBe('Clientes');
    expect(find('header #action')).toBeTruthy();
    expect(find('aside #footer')).toBeTruthy();
    expect(find('main#conteudo #body')).toBeTruthy();
  });

  it('marca o link atual, inclusive em sub-rotas e rotas associadas', async () => {
    const { fixture, find } = await create();
    const current = () => find('nav a[aria-current="page"]')?.textContent?.trim();
    for (const [url, label] of [
      ['/clientes/1?aba=2', 'Clientes'],
      ['/importar', 'Clientes'],
      ['/sobre', 'Sobre'],
    ]) {
      await TestBed.inject(Router).navigateByUrl(url);
      await fixture.whenStable();
      expect(current()).toBe(label);
    }
  });

  it('atalho leva o foco ao conteúdo sem navegar', async () => {
    const { find } = await create();
    const skip = find('.paki-app-shell__skip');
    expect(skip.textContent).toBe('Ir para o conteúdo');
    skip.click();
    expect(document.activeElement).toBe(find('main'));
    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('abre a gaveta com foco no fechar e conteúdo inerte; Esc devolve o foco', async () => {
    const { find, openButton, closeButton } = await create();
    openButton.click();
    expect(openButton.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(closeButton);
    expect(find('.paki-app-shell__main').inert).toBe(true);
    expect(document.documentElement.style.overflow).toBe('hidden');

    escape();
    expect(openButton.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(openButton);
    expect(find('.paki-app-shell__main').inert).toBe(false);
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('ignora o Esc enquanto há um diálogo aberto', async () => {
    const { openButton } = await create();
    openButton.click();
    const dialog = document.body.appendChild(document.createElement('dialog'));
    dialog.setAttribute('open', '');
    escape();
    expect(openButton.getAttribute('aria-expanded')).toBe('true');
  });

  it('fecha a gaveta pelo véu, pelo botão e por um link', async () => {
    const { find, openButton, closeButton } = await create();
    for (const target of [find('.paki-app-shell__veil'), closeButton, find('nav a')]) {
      openButton.click();
      target.click();
      expect(openButton.getAttribute('aria-expanded')).toBe('false');
    }
  });

  it('fecha a gaveta antes de emitir a saída', async () => {
    const { fixture, find, openButton } = await create();
    openButton.click();
    find('button[aria-label="Sair"]').click();
    expect(openButton.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(openButton);
    expect(fixture.componentInstance.logouts).toBe(1);
  });
});
