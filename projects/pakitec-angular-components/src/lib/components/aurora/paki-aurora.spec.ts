import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { REDUCED_MOTION_QUERY, installMotionFakes } from '../../../testing/motion-fakes';
import { settle } from '../../../testing/text-entrance.contract';
import { PakiAurora } from './paki-aurora';

@Component({
  imports: [PakiAurora],
  template: `<paki-aurora
    [colors]="colors()"
    [duration]="duration()"
    [intensity]="intensity()"
    [animationDisabled]="disabled()"
    ><button type="button" (click)="clicks = clicks + 1">Assinar</button></paki-aurora
  >`,
})
class Page {
  readonly colors = signal<string[]>([]);
  readonly duration = signal(12000);
  readonly intensity = signal(0.15);
  readonly disabled = signal(false);
  clicks = 0;
}

describe('PakiAurora', () => {
  let fakes: ReturnType<typeof installMotionFakes>;

  beforeEach(() => (fakes = installMotionFakes()));
  afterEach(() => {
    TestBed.resetTestingModule();
    fakes.restore();
    document.documentElement.removeAttribute('data-theme');
  });

  const render = async (setup: (page: Page) => void = () => {}) => {
    const fixture = TestBed.createComponent(Page);
    // Sem escolha no teste, a página usa as entradas padrão do item.
    setup(fixture.componentInstance);
    await settle(fixture);
    const page = fixture.componentInstance;
    const host = (fixture.nativeElement as HTMLElement).querySelector('paki-aurora') as HTMLElement;
    const background = host.querySelector('.paki-aurora__background') as HTMLElement;
    const see = async (intersecting: boolean) => {
      fakes.intersection.trigger(host, { intersecting });
      await settle(fixture);
    };
    const state = () => {
      if (!host.classList.contains('paki-aurora--animated')) return 'static';
      return host.classList.contains('paki-aurora--running') ? 'running' : 'paused';
    };
    const colors = () =>
      [1, 2, 3, 4, 5].map((i) => host.style.getPropertyValue(`--paki-aurora-color-${i}`));
    return { fixture, page, host, background, see, state, colors };
  };
  const property = (host: HTMLElement, name: string) =>
    host.style.getPropertyValue(`--paki-aurora-${name}`);

  describe('cores', () => {
    it('usa destaque, informação e destaque suave por padrão', async () => {
      const fixture = TestBed.createComponent(PakiAurora);
      await settle(fixture);
      const { style } = fixture.nativeElement as HTMLElement;

      expect(style.getPropertyValue('--paki-aurora-color-1')).toBe('var(--color-accent, #4f46e5)');
      expect(style.getPropertyValue('--paki-aurora-color-2')).toBe('var(--info-500, #0891b2)');
      expect(style.getPropertyValue('--paki-aurora-color-3')).toBe(
        'var(--color-accent-tint, #eef0ff)',
      );
    });

    it('repete em ciclo as cores escolhidas', async () => {
      const { colors } = await render((page) => page.colors.set(['red', 'blue']));

      expect(colors()).toEqual(['red', 'blue', 'red', 'blue', 'red']);
    });

    it('usa só as 5 primeiras cores válidas', async () => {
      const { colors } = await render((page) =>
        page.colors.set(['red', 'invalid', 'blue', 'green', 'gold', 'navy', 'teal']),
      );

      expect(colors()).toEqual(['red', 'blue', 'green', 'gold', 'navy']);
    });

    it('usa o padrão com menos de 2 cores válidas ou sem lista', async () => {
      const { fixture, page, colors } = await render();

      for (const received of [null, [], ['red'], ['red', 'invalid']]) {
        page.colors.set(received as string[]);
        await settle(fixture);
        expect(colors()).toEqual(['', '', '', '', '']);
      }
    });

    it('valida as cores de novo na troca de tema', async () => {
      const { fixture, host, colors } = await render((page) =>
        page.colors.set(['red', 'var(--cor-do-tema)']),
      );
      expect(colors()[0]).toBe('');

      // O jsdom não herda variáveis da raiz; por isso a variável vai direto no host.
      host.style.setProperty('--cor-do-tema', 'blue');
      document.documentElement.setAttribute('data-theme', 'dark');
      // O MutationObserver avisa em uma microtarefa.
      await Promise.resolve();
      await settle(fixture);

      expect(colors()[1]).toBe('var(--cor-do-tema)');
    });
  });

  it.each([
    [12000, 0.15, '12000ms', '0.15'],
    [1, -1, '6000ms', '0'],
    [99999, 2, '60000ms', '0.6'],
    [NaN, NaN, '12000ms', '0.15'],
  ])('aplica os limites a duration %s e intensity %s', async (duration, intensity, ms, max) => {
    const { host } = await render((page) => {
      page.duration.set(duration);
      page.intensity.set(intensity);
    });

    expect(property(host, 'duration')).toBe(ms);
    expect(property(host, 'intensity')).toBe(max);
  });

  it('não dá altura ao host e recorta a decoração na área dele', async () => {
    const { background } = await render();

    // Fora do fluxo e recortada, a decoração some quando a área não tem altura.
    const style = getComputedStyle(background);
    expect(style.position).toBe('absolute');
    expect(style.overflow).toBe('hidden');
  });

  it('não intercepta o clique, é ignorada pelo leitor e não cria alvo de foco', async () => {
    const { page, host, background } = await render();

    host.querySelector('button')!.click();

    expect(page.clicks).toBe(1);
    expect(getComputedStyle(background).pointerEvents).toBe('none');
    expect(background.getAttribute('aria-hidden')).toBe('true');
    expect(background.textContent!.trim()).toBe('');
    expect(host.querySelectorAll('[tabindex], a, button, input')).toHaveLength(1);
    expect(host.hasAttribute('tabindex')).toBe(false);
  });

  it('só se move na tela e com a aba visível', async () => {
    const { fixture, see, state } = await render();
    expect(state()).toBe('paused');

    await see(true);
    expect(state()).toBe('running');
    fakes.visibility.set(true);
    await settle(fixture);
    expect(state()).toBe('paused');
    fakes.visibility.set(false);
    await settle(fixture);
    expect(state()).toBe('running');
    await see(false);
    expect(state()).toBe('paused');
  });

  it('fica parada com movimento reduzido e retoma quando a preferência volta', async () => {
    fakes.media.set(REDUCED_MOTION_QUERY, true);
    const { fixture, host, see, state } = await render();
    expect(state()).toBe('static');
    expect(fakes.intersection.activeCount()).toBe(0);
    expect(host.textContent!.trim()).toBe('Assinar');

    fakes.media.set(REDUCED_MOTION_QUERY, false);
    await settle(fixture);
    await see(true);
    expect(state()).toBe('running');

    fakes.media.set(REDUCED_MOTION_QUERY, true);
    await settle(fixture);
    expect(state()).toBe('static');
  });

  it('para quando desativada durante o uso', async () => {
    const { fixture, page, see, state } = await render();
    await see(true);

    page.disabled.set(true);
    await settle(fixture);

    expect(state()).toBe('static');
    expect(fakes.intersection.activeCount()).toBe(0);
  });

  it('fica parada e legível sem IntersectionObserver', async () => {
    const targets = [...new Set<object>([globalThis, document.defaultView!])];
    const originals = targets.map(
      (item) => Object.getOwnPropertyDescriptor(item, 'IntersectionObserver')!,
    );
    targets.forEach((item) =>
      Object.defineProperty(item, 'IntersectionObserver', { configurable: true, value: undefined }),
    );
    try {
      const { host, state } = await render();

      expect(state()).toBe('static');
      expect(host.textContent!.trim()).toBe('Assinar');
    } finally {
      targets.forEach((item, i) =>
        Object.defineProperty(item, 'IntersectionObserver', originals[i]),
      );
    }
  });

    it('libera observer e ouvinte ao ser destruída', async () => {
    const removed = vi.spyOn(document, 'removeEventListener');
    const { fixture, see } = await render();
    await see(true);

    fixture.destroy();

    expect(fakes.intersection.activeCount()).toBe(0);
    expect(removed).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
    removed.mockRestore();
  });
});
