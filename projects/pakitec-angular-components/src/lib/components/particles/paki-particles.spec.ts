import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import {
  FINE_POINTER_QUERY,
  REDUCED_MOTION_QUERY,
  installMotionFakes,
} from '../../../testing/motion-fakes';
import { settle } from '../../../testing/text-entrance.contract';
import { PakiParticles } from './paki-particles';

@Component({
  imports: [PakiParticles],
  template: `<paki-particles
    [count]="count()"
    [color]="color()"
    [size]="size()"
    [speed]="speed()"
    [opacity]="opacity()"
    [interactive]="interactive()"
    [animationDisabled]="disabled()"
    ><button type="button" (click)="clicks = clicks + 1">Assinar</button></paki-particles
  >`,
})
class Page {
  readonly count = signal(60);
  readonly color = signal('red');
  readonly size = signal(3);
  readonly speed = signal(20);
  readonly opacity = signal(0.5);
  readonly interactive = signal(false);
  readonly disabled = signal(false);
  clicks = 0;
}

describe('PakiParticles', () => {
  let fakes: ReturnType<typeof installMotionFakes>;

  beforeEach(() => (fakes = installMotionFakes()));
  afterEach(() => {
    TestBed.resetTestingModule();
    fakes.restore();
    vi.restoreAllMocks();
    document.documentElement.removeAttribute('data-theme');
  });

  const render = async (setup: (page: Page) => void = () => {}, width = 800) => {
    const fixture = TestBed.createComponent(Page);
    setup(fixture.componentInstance);
    await settle(fixture);
    const page = fixture.componentInstance;
    const host = (fixture.nativeElement as HTMLElement).querySelector(
      'paki-particles',
    ) as HTMLElement;
    const canvas = host.querySelector('canvas')!;
    const update = () => settle(fixture);
    const resize = async (nextWidth: number, height = 400) => {
      fakes.resize.trigger(canvas, nextWidth, height);
      await update();
    };
    const see = async (intersecting: boolean) => {
      fakes.intersection.trigger(host, { intersecting });
      await update();
    };
    if (width) await resize(width);
    return { fixture, page, host, canvas, update, resize, see };
  };

  const context = () => fakes.canvas.context;
  const clear = () => {
    const { arc, clearRect, fill } = context();
    [arc, clearRect, fill].forEach((mock) => mock.mockClear());
  };
  /** Desenha um quadro e retorna os arcos dele. */
  const frame = (timestamp: number) => {
    clear();
    fakes.frames.step(timestamp);
    return context().arc.mock.calls as number[][];
  };

  describe('desenho', () => {
    it.each([
      [800, 200],
      [599, 80],
    ])('com largura %s e count 1000, desenha %s partículas', async (width, amount) => {
      const { see } = await render((page) => page.count.set(1000), width);
      await see(true);

      expect(frame(0)).toHaveLength(amount);
      expect(context().fill).toHaveBeenCalledTimes(1);
    });

    it('usa os padrões do item', async () => {
      const { see } = await render();
      await see(true);

      const arcs = frame(0);

      expect(arcs).toHaveLength(60);
      expect(arcs.every(([, , radius]) => radius >= 0.75 && radius <= 1.5)).toBe(true);
      expect(context().globalAlpha).toBe(0.5);
    });

    it('limita size e opacity, e usa o padrão com número não finito', async () => {
      const { page, update, see } = await render((item) => {
        item.size.set(99);
        item.opacity.set(9);
        item.count.set(NaN);
      });
      await see(true);
      const arcs = frame(0);
      expect(arcs).toHaveLength(60);
      expect(Math.max(...arcs.map((item) => item[2]))).toBeGreaterThan(1.5);
      expect(Math.max(...arcs.map((item) => item[2]))).toBeLessThanOrEqual(3);
      expect(context().globalAlpha).toBe(1);

      page.opacity.set(-1);
      await update();
      expect(context().globalAlpha).toBe(0);
    });

    it('move a 20 px por segundo e não salta após a pausa', async () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.5);
      const { see } = await render();
      await see(true);

      expect(frame(1000)[0][0]).toBeCloseTo(400);
      expect(frame(1100)[0][0]).toBeCloseTo(398);
      await see(false);
      await see(true);
      expect(frame(9000)[0][0]).toBeCloseTo(398);
    });

    it('limita o devicePixelRatio a 2', async () => {
      const view = document.defaultView!;
      const original = Object.getOwnPropertyDescriptor(view, 'devicePixelRatio');
      Object.defineProperty(view, 'devicePixelRatio', { configurable: true, value: 3 });
      try {
        const { canvas } = await render();

        expect([canvas.width, canvas.height]).toEqual([1600, 800]);
      } finally {
        if (original) Object.defineProperty(view, 'devicePixelRatio', original);
        else Reflect.deleteProperty(view, 'devicePixelRatio');
      }
    });

    it('ajusta a área e a quantidade no redimensionamento', async () => {
      const { canvas, resize, see } = await render((page) => page.count.set(150));
      await see(true);
      expect(frame(0)).toHaveLength(150);

      await resize(300, 200);

      expect([canvas.width, canvas.height]).toEqual([300, 200]);
      const arcs = frame(16);
      expect(arcs).toHaveLength(80);
      expect(arcs.every(([x, y]) => x >= 0 && x <= 300 && y >= 0 && y <= 200)).toBe(true);
    });

    it('relê a cor na troca de tema', async () => {
      const { host, update } = await render((page) => page.color.set('var(--cor-do-tema)'));
      const standard = context().fillStyle;

      // O jsdom não herda variáveis da raiz; por isso a variável vai direto no host.
      host.style.setProperty('--cor-do-tema', 'rgb(0, 0, 255)');
      document.documentElement.setAttribute('data-theme', 'dark');
      // O MutationObserver avisa em uma microtarefa.
      await Promise.resolve();
      await update();

      expect(standard).not.toBe('rgb(0, 0, 255)');
      expect(context().fillStyle).toBe('rgb(0, 0, 255)');
    });
  });

  describe('quadros', () => {
    it('só processa quadros na tela e com a aba visível', async () => {
      const { update, see } = await render();
      expect(fakes.frames.pendingCount()).toBe(0);

      await see(true);
      expect(fakes.frames.pendingCount()).toBe(1);
      fakes.visibility.set(true);
      await update();
      expect(fakes.frames.pendingCount()).toBe(0);
      fakes.visibility.set(false);
      await update();
      expect(fakes.frames.pendingCount()).toBe(1);
      await see(false);
      expect(fakes.frames.pendingCount()).toBe(0);
    });

    it.each([
      ['count 0', (page: Page) => page.count.set(0), 800],
      ['área sem tamanho', () => {}, 0],
    ])('não desenha nem processa quadros com %s', async (_name, setup, width) => {
      const { see } = await render(setup, width);
      await see(true);

      expect(fakes.frames.pendingCount()).toBe(0);
      expect(context().fill).not.toHaveBeenCalled();
    });

    it('limpa o desenho quando count passa a 0', async () => {
      const { page, update, see } = await render();
      await see(true);
      clear();

      page.count.set(0);
      await update();

      expect(context().clearRect).toHaveBeenCalled();
      expect(context().fill).not.toHaveBeenCalled();
      expect(fakes.frames.pendingCount()).toBe(0);
    });

    it.each([
      ['speed 0', (page: Page) => page.speed.set(0)],
      ['animação desativada', (page: Page) => page.disabled.set(true)],
    ])('mostra partículas paradas com %s', async (_name, setup) => {
      const { see } = await render(setup);
      await see(true);

      expect(context().fill).toHaveBeenCalled();
      expect(fakes.frames.pendingCount()).toBe(0);
    });

    it('para com movimento reduzido e retoma quando a preferência volta', async () => {
      fakes.media.set(REDUCED_MOTION_QUERY, true);
      const { update, see } = await render();
      expect(context().fill).toHaveBeenCalled();
      expect(fakes.intersection.activeCount()).toBe(0);
      expect(fakes.frames.pendingCount()).toBe(0);

      fakes.media.set(REDUCED_MOTION_QUERY, false);
      await update();
      await see(true);
      expect(fakes.frames.pendingCount()).toBe(1);

      fakes.media.set(REDUCED_MOTION_QUERY, true);
      await update();
      expect(fakes.frames.pendingCount()).toBe(0);
    });
  });

  describe('interação', () => {
    /** Todas as partículas nascem em (400, 200). */
    const interact = async (pointerType: string, setup: (page: Page) => void = () => {}) => {
      vi.spyOn(Math, 'random').mockReturnValue(0.5);
      const item = await render((page) => {
        page.interactive.set(true);
        setup(page);
      });
      item.host.getBoundingClientRect = () =>
        ({ left: 0, top: 0, width: 800, height: 400 }) as DOMRect;
      await item.see(true);
      frame(0);
      item.host.dispatchEvent(
        Object.assign(new Event('pointermove'), { pointerType, clientX: 380, clientY: 200 }),
      );
      return { ...item, x: () => frame(100)[0][0] };
    };

    it('afasta as partículas próximas do mouse', async () => {
      const { host, x } = await interact('mouse');

      // Sem cursor, a partícula iria para 398.
      expect(x()).toBeGreaterThan(420);

      host.dispatchEvent(new Event('pointerleave'));
      const after = frame(200)[0][0];
      expect(frame(300)[0][0]).toBeCloseTo(after - 2);
    });

    it('não reage ao toque', async () => {
      const { x } = await interact('touch');

      expect(x()).toBeCloseTo(398);
    });

    it('não reage sem ponteiro fino', async () => {
      fakes.media.set(FINE_POINTER_QUERY, false);
      const { x } = await interact('mouse');

      expect(x()).toBeCloseTo(398);
    });

    it('não reage com interactive desligado', async () => {
      const { x } = await interact('mouse', (page) => page.interactive.set(false));

      expect(x()).toBeCloseTo(398);
    });
  });

  it('não intercepta o clique, é ignorado pelo leitor e não cria alvo de foco', async () => {
    const { page, host, canvas } = await render();

    host.querySelector('button')!.click();

    expect(page.clicks).toBe(1);
    expect(getComputedStyle(canvas).pointerEvents).toBe('none');
    expect(canvas.getAttribute('aria-hidden')).toBe('true');
    expect(host.querySelectorAll('[tabindex], a, button, input')).toHaveLength(1);
    expect(host.hasAttribute('tabindex')).toBe(false);
  });

  it('mostra só o conteúdo sem suporte a canvas', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const { host, see } = await render();
    await see(true);

    expect(fakes.frames.pendingCount()).toBe(0);
    expect(host.textContent!.trim()).toBe('Assinar');
  });

  it.each(['IntersectionObserver', 'ResizeObserver'])('não falha sem %s', async (name) => {
    const targets = [...new Set<object>([globalThis, document.defaultView!])];
    const originals = targets.map((item) => Object.getOwnPropertyDescriptor(item, name)!);
    targets.forEach((item) =>
      Object.defineProperty(item, name, { configurable: true, value: undefined }),
    );
    try {
      const { host } = await render(() => {}, name === 'ResizeObserver' ? 0 : 800);

      expect(fakes.frames.pendingCount()).toBe(0);
      expect(host.textContent!.trim()).toBe('Assinar');
    } finally {
      targets.forEach((item, i) => Object.defineProperty(item, name, originals[i]));
    }
  });

  it('libera observers, ouvintes e quadro ao ser destruído', async () => {
    const removed = vi.spyOn(document, 'removeEventListener');
    const { fixture, host, see } = await render((page) => page.interactive.set(true));
    await see(true);
    const unlisten = vi.spyOn(host, 'removeEventListener');

    fixture.destroy();
    // O agendador do Angular também pede quadros; o que importa é não haver novo desenho.
    expect(frame(16)).toHaveLength(0);
    expect(fakes.frames.pendingCount()).toBe(0);
    expect(fakes.intersection.activeCount()).toBe(0);
    expect(fakes.resize.activeCount()).toBe(0);
    expect(removed).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
    expect(unlisten).toHaveBeenCalledWith('pointermove', expect.any(Function));
  });
});
