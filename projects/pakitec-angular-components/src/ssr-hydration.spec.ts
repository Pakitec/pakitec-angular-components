import { ApplicationRef, ErrorHandler } from '@angular/core';
import { bootstrapApplication, provideClientHydration } from '@angular/platform-browser';
import {
  provideServerRendering,
  renderApplication,
  ɵENABLE_DOM_EMULATION as ENABLE_DOM_EMULATION,
} from '@angular/platform-server';

import { SsrHost } from './testing/ssr-host.component';

// Sem a emulação, o `platform-server` usa o `document` do jsdom e não troca os globais
// pelos do `domino`, o que quebraria os testes seguintes do mesmo worker. O caminho com
// `domino` é coberto por `ssr-render.spec.ts`.
async function renderOnServer(): Promise<string> {
  document.body.innerHTML = '<paki-ssr-host></paki-ssr-host>';
  const html = await renderApplication(
    (context) =>
      bootstrapApplication(
        SsrHost,
        { providers: [provideServerRendering(), provideClientHydration()] },
        context,
      ),
    { url: '/', document, platformProviders: [{ provide: ENABLE_DOM_EMULATION, useValue: false }] },
  );
  document.body.innerHTML = '';
  return html;
}

/** Coloca o HTML do servidor no documento e inicia a aplicação com hidratação. */
async function hydrate(html: string) {
  const parsed = new DOMParser().parseFromString(html, 'text/html');
  document.body.innerHTML = parsed.body.innerHTML;

  const errors: unknown[] = [];
  const nodes = Array.from(document.body.querySelectorAll('paki-ssr-host, paki-ssr-host *'));
  const app: ApplicationRef = await bootstrapApplication(SsrHost, {
    providers: [
      provideClientHydration(),
      { provide: ErrorHandler, useValue: { handleError: (e: unknown) => errors.push(e) } },
    ],
  });
  await app.whenStable();
  return { app, errors, nodes };
}

const ITEM_TEXTS = [
  'Título dividido no servidor',
  'Parágrafo desfocado no servidor',
  'Brilho no servidor',
  'Gradiente no servidor',
  'R$ 1.234,50',
  'Bloco revelado no servidor',
  'Botão magnético no servidor',
  'Card com luz no servidor',
  'Card inclinado no servidor',
  'Borda animada no servidor',
  'Texto sobre a aurora no servidor',
  'Texto sobre as partículas no servidor',
];

describe('Hidratação', () => {
  let app: ApplicationRef | undefined;
  let messages: unknown[][];

  beforeEach(() => {
    messages = [];
    vi.spyOn(console, 'error').mockImplementation((...args) => void messages.push(args));
    vi.spyOn(console, 'warn').mockImplementation((...args) => void messages.push(args));
  });

  afterEach(() => {
    app?.destroy();
    app = undefined;
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  const hydrationErrors = (errors: unknown[]) =>
    [...errors, ...messages.flat()].map(String).filter((text) => /NG0?5\d\d/.test(text));

  it('assume o HTML do servidor sem erro nem divergência', async () => {
    const html = await renderOnServer();
    const before = (globalThis as { ngDevMode?: { hydratedComponents: number } }).ngDevMode!;
    const hydratedBefore = before.hydratedComponents;

    const result = await hydrate(html);
    app = result.app;

    expect(hydrationErrors(result.errors)).toEqual([]);
    expect(result.errors).toEqual([]);
    // Raiz, componente de prova e itens publicados.
    expect(before.hydratedComponents - hydratedBefore).toBe(11);
    // O `span` da `PakiStarBorder` é anexado no navegador, depois da hidratação.
    const after = Array.from(
      document.body.querySelectorAll('paki-ssr-host, paki-ssr-host *:not(.paki-star-border)'),
    );
    expect(after.length).toBe(result.nodes.length);
    after.forEach((node, index) => expect(node).toBe(result.nodes[index]));
    // Os 12 itens continuam legíveis depois da hidratação.
    for (const text of ITEM_TEXTS) expect(document.body.textContent).toContain(text);
  });

  it('distingue o item hidratado do item criado no navegador', async () => {
    const result = await hydrate(await renderOnServer());
    app = result.app;
    const host = app.components[0].instance as SsrHost;

    host.showClient.set(true);
    await app.whenStable();

    expect(host.server().origin).toBe('hydrated');
    expect(host.server().started).toBe(true);
    expect(host.client()!.origin).toBe('client');
    expect(result.errors).toEqual([]);
  });

  // Controle: sem ele, o teste passaria mesmo se a hidratação não conferisse nada.
  // No Angular 22.1 em modo de desenvolvimento, uma asserção interna substitui a
  // mensagem NG0500. Por isso o controle aceita também a origem da conferência de nós,
  // e o teste principal exige zero erros de qualquer tipo.
  it('detecta um HTML de servidor divergente', async () => {
    const html = (await renderOnServer()).replace(
      /<p class="probe-text">(.*?)<\/p>/,
      '<span class="probe-text">$1</span>',
    );
    expect(html).toContain('<span class="probe-text">');

    let errors: unknown[] = [];
    try {
      const result = await hydrate(html);
      app = result.app;
      errors = result.errors;
    } catch (error) {
      errors = [error];
    }

    const stacks = errors.map((error) => (error as Error).stack).join('\n');
    expect(stacks).toMatch(/NG0?5\d\d|validateMatchingNode/);
  });
});
