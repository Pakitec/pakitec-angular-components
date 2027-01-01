// @vitest-environment node
import { ɵgetDOM as getDOM } from '@angular/common';
import { bootstrapApplication, provideClientHydration } from '@angular/platform-browser';
import {
  provideServerRendering,
  renderApplication,
  ɵDominoAdapter as DominoAdapter,
} from '@angular/platform-server';

import { SsrHost } from './testing/ssr-host.component';

describe('SSR (renderização no servidor)', () => {
  let original: object;
  let globals: PropertyDescriptorMap;

  // O setup do `ng test` fixa o adaptador de DOM de navegador, que lê o `document`
  // global. Um servidor real usa o `DominoAdapter`; o teste troca o protótipo e restaura.
  // O `platform-server` também copia os tipos do `domino` para `globalThis`. Com
  // `isolate: false`, eles vazariam para os testes seguintes do mesmo worker.
  beforeAll(() => {
    globals = Object.getOwnPropertyDescriptors(globalThis);
    original = Object.getPrototypeOf(getDOM());
    Object.setPrototypeOf(getDOM(), DominoAdapter.prototype);
  });
  afterAll(() => {
    Object.setPrototypeOf(getDOM(), original);
    for (const name of Object.getOwnPropertyNames(globalThis)) {
      const before = globals[name];
      if (!before) Reflect.deleteProperty(globalThis, name);
      else if (before.value !== Object.getOwnPropertyDescriptor(globalThis, name)!.value) {
        Object.defineProperty(globalThis, name, before);
      }
    }
  });

  it('renderiza o conteúdo legível sem tocar window ou document', async () => {
    // Sem os globais do navegador, qualquer acesso direto a eles lança erro.
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');
    const error = vi.spyOn(console, 'error');

    try {
      const html = await renderApplication(
        (context) =>
          bootstrapApplication(
            SsrHost,
            { providers: [provideServerRendering(), provideClientHydration()] },
            context,
          ),
        { document: '<html><body><paki-ssr-host></paki-ssr-host></body></html>', url: '/' },
      );

      expect(html).toContain('Página de teste');
      expect(html).toContain('Conteúdo legível no servidor</p>');
      expect(html).toContain('data-paki-ssr');
      expect(html).toContain('Título dividido no servidor</span>');
      expect(html).toContain('Parágrafo desfocado no servidor</span>');
      expect(html).toContain('Brilho no servidor</span>');
      expect(html).toContain('Gradiente no servidor</span>');
      expect(html).toContain('R$ 1.234,50</span>');
      expect(html).toContain('Bloco revelado no servidor</section>');
      expect(html).toContain('Botão magnético no servidor</button>');
      expect(html).toContain('Card com luz no servidor</p>');
      expect(html).toContain('Card inclinado no servidor</p>');
      // O `span` decorativo só existe no navegador.
      expect(html).toContain('Borda animada no servidor</button>');
      expect(html).toContain('Texto sobre a aurora no servidor</p>');
      expect(html).toContain('Texto sobre as partículas no servidor</p>');
      expect(html).toContain('ngh=');
      expect(html).not.toContain('Criado no navegador');
      expect(error).not.toHaveBeenCalled();
    } finally {
      error.mockRestore();
    }
  });
});
