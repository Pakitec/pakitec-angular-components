/**
 * Verificação conjunta: os 12 itens na mesma página. Os estados e limites de cada item
 * ficam no spec do próprio item; o servidor e a hidratação, nos specs `ssr-*`.
 */
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { PakiAurora } from './lib/components/aurora/paki-aurora';
import { PakiBlurText } from './lib/components/blur-text/paki-blur-text';
import { PakiCountUp } from './lib/components/count-up/paki-count-up';
import { PakiGradientText } from './lib/components/gradient-text/paki-gradient-text';
import { PakiMagnet } from './lib/components/magnet/paki-magnet';
import { PakiParticles } from './lib/components/particles/paki-particles';
import { PakiReveal } from './lib/components/reveal/paki-reveal';
import { PakiShinyText } from './lib/components/shiny-text/paki-shiny-text';
import { PakiSplitText } from './lib/components/split-text/paki-split-text';
import { PakiSpotlightCard } from './lib/components/spotlight-card/paki-spotlight-card';
import { PakiStarBorder } from './lib/components/star-border/paki-star-border';
import { PakiTiltedCard } from './lib/components/tilted-card/paki-tilted-card';
import {
  FINE_POINTER_QUERY,
  REDUCED_MOTION_QUERY,
  installMotionFakes,
} from './testing/motion-fakes';
import { readableText, settle } from './testing/text-entrance.contract';

@Component({
  imports: [
    PakiSplitText,
    PakiBlurText,
    PakiShinyText,
    PakiGradientText,
    PakiCountUp,
    PakiReveal,
    PakiSpotlightCard,
    PakiMagnet,
    PakiTiltedCard,
    PakiStarBorder,
    PakiAurora,
    PakiParticles,
  ],
  template: `
    <paki-split-text text="Texto um" [animationDisabled]="off()" />
    <paki-blur-text text="Texto dois" [animationDisabled]="off()" />
    <paki-shiny-text text="Texto três" [animationDisabled]="off()" />
    <paki-gradient-text text="Texto quatro" [animationDisabled]="off()" />
    <paki-count-up [value]="55" prefix="Texto " [animationDisabled]="off()" />
    <div pakiReveal [revealDisabled]="off()"><button type="button">Texto seis</button></div>
    <paki-spotlight-card [animationDisabled]="off()">
      <button type="button">Texto sete</button>
    </paki-spotlight-card>
    <button type="button" pakiMagnet [magnetDisabled]="off()">Texto oito</button>
    <paki-tilted-card [animationDisabled]="off()">
      <button type="button">Texto nove</button>
    </paki-tilted-card>
    <button type="button" pakiStarBorder [starBorderDisabled]="off()">Texto dez</button>
    <paki-aurora [animationDisabled]="off()">
      <button type="button">Texto onze</button>
    </paki-aurora>
    <paki-particles [interactive]="true" [animationDisabled]="off()">
      <button type="button">Texto doze</button>
    </paki-particles>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class AllItems {
  readonly off = signal(false);
}

const TEXTS = [
  'Texto um',
  'Texto dois',
  'Texto três',
  'Texto quatro',
  'Texto 55',
  'Texto seis',
  'Texto sete',
  'Texto oito',
  'Texto nove',
  'Texto dez',
  'Texto onze',
  'Texto doze',
];
const BUTTONS = TEXTS.slice(5);
const DECORATION =
  'canvas, .paki-aurora__background, .paki-spotlight__light, .paki-tilted__glare, .paki-star-border';

describe('Os 12 itens juntos', () => {
  let fakes: ReturnType<typeof installMotionFakes>;
  let original: PropertyDescriptor | undefined;
  let errors: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    fakes = installMotionFakes();
    errors = vi.spyOn(console, 'error');
    // O jsdom não tem `@property`; sem ele, a borda animada fica sempre parada.
    original = Object.getOwnPropertyDescriptor(document.defaultView!, 'CSSPropertyRule');
    Object.defineProperty(document.defaultView!, 'CSSPropertyRule', {
      configurable: true,
      writable: true,
      value: class {},
    });
  });
  afterEach(() => {
    TestBed.resetTestingModule();
    if (original) Object.defineProperty(document.defaultView!, 'CSSPropertyRule', original);
    else Reflect.deleteProperty(document.defaultView!, 'CSSPropertyRule');
    errors.mockRestore();
    fakes.restore();
  });

  const render = async () => {
    const fixture = TestBed.createComponent(AllItems);
    await settle(fixture);
    const root = fixture.nativeElement as HTMLElement;
    const all = [root, ...root.querySelectorAll('*')];
    /** Coloca os itens na tela e dá área ao canvas das partículas. */
    const enter = async (intersecting = true) => {
      for (const element of all) fakes.intersection.trigger(element, { intersecting });
      fakes.resize.trigger(root.querySelector('canvas')!, 800, 400);
      await settle(fixture);
    };
    const running = () => fakes.animate.animations.filter((item) => item.playState === 'running');
    return { fixture, root, enter, running };
  };

  const count = (root: Element, selector: string) => root.querySelectorAll(selector).length;
  const MOVING =
    '.paki-shiny--animated, .paki-gradient--animated, .paki-aurora--animated, ' +
    '.paki-star-border--animated, .paki-text--pending, .paki-count-up--live';
  const RUNNING = '.paki-gradient--running, .paki-aurora--running, .paki-star-border--running';

  const point = (element: Element, type: string, pointerType: string) => {
    const event = new document.defaultView!.MouseEvent(type, {
      bubbles: true,
      clientX: 10,
      clientY: 10,
    });
    Object.defineProperty(event, 'pointerType', { value: pointerType });
    element.dispatchEvent(event);
  };

  /**
   * Avança o tempo até terminar a contagem, que é entrada e não pausa. Também consome os
   * quadros do agendador zoneless. Só um laço contínuo ativo pediria outro quadro.
   */
  const drainFrames = () => [0, 20000, 20016].forEach((time) => fakes.frames.step(time));

  const expectStill = (root: HTMLElement, running: () => unknown[]) => {
    expect(count(root, MOVING)).toBe(0);
    expect(count(root, '.paki-hover--ready, .paki-text__part')).toBe(0);
    expect(running()).toEqual([]);
    expect(fakes.frames.pendingCount()).toBe(0);
    const text = readableText(root);
    for (const item of TEXTS) expect(text).toContain(item);
  };

  it.each([
    ['com movimento reduzido', () => fakes.media.set(REDUCED_MOTION_QUERY, true), false],
    ['com a animação desativada pela entrada', () => {}, true],
  ])('ficam no estado final ou na versão estática %s', async (_name, prepare, off) => {
    prepare();
    const { fixture, root, enter, running } = await render();
    fixture.componentInstance.off.set(off);
    await settle(fixture);
    await enter();

    expectStill(root, running);
  });

  it('mudam de estado quando a preferência muda, sem repetir as entradas', async () => {
    const { fixture, root, enter, running } = await render();
    await enter();
    expect(running().length).toBeGreaterThan(0);
    expect(count(root, RUNNING)).toBe(3);
    expect(fakes.frames.pendingCount()).toBeGreaterThan(0);

    fakes.media.set(REDUCED_MOTION_QUERY, true);
    await settle(fixture);
    expectStill(root, running);

    fakes.media.set(REDUCED_MOTION_QUERY, false);
    await settle(fixture);
    await enter();
    expect(count(root, RUNNING)).toBe(3);
    // Luz, inclinação e partículas interativas.
    expect(count(root, '.paki-hover--ready')).toBe(3);
    expect(count(root, '.paki-text__part, .paki-count-up--live')).toBe(0);
    // Só a passagem de brilho volta: as animações de entrada não se repetem.
    expect(running()).toHaveLength(1);
  });

  it('são lidos uma única vez, com a decoração ignorada', async () => {
    const { root, enter } = await render();
    await enter();

    const text = readableText(root);
    for (const item of TEXTS) expect(text.split(item)).toHaveLength(2);
    const decoration = root.querySelectorAll(DECORATION);
    expect(decoration).toHaveLength(5);
    decoration.forEach((node) => expect(node.getAttribute('aria-hidden')).toBe('true'));
  });

  it('não mudam o foco, a ordem de tabulação nem o teclado', async () => {
    const { root, enter } = await render();
    await enter();

    const focusable = [...root.querySelectorAll<HTMLElement>('a, button, input, [tabindex]')];
    expect(focusable.map((element) => element.textContent!.trim())).toEqual(BUTTONS);
    expect(count(root, '[tabindex]')).toBe(0);
    for (const element of focusable) {
      element.focus();
      expect(document.activeElement).toBe(element);
      const key = new document.defaultView!.KeyboardEvent('keydown', {
        key: 'Tab',
        bubbles: true,
        cancelable: true,
      });
      element.dispatchEvent(key);
      expect(key.defaultPrevented).toBe(false);
    }
  });

  it('ignoram o toque e mantêm o clique', async () => {
    // Aparelho híbrido: a media query aceita o mouse, e o evento diz que é toque.
    expect(fakes.media.list(FINE_POINTER_QUERY).matches).toBe(true);
    const { root, enter } = await render();
    await enter();

    let clicks = 0;
    root.addEventListener('click', () => clicks++);
    for (const button of root.querySelectorAll('button')) {
      point(button, 'pointerdown', 'touch');
      point(button, 'pointermove', 'touch');
      button.click();
    }

    expect(clicks).toBe(BUTTONS.length);
    expect(count(root, '.paki-hover--active')).toBe(0);
    expect(root.querySelector<HTMLElement>('[pakimagnet]')!.style.translate).toBeFalsy();
    expect(root.querySelector<HTMLElement>('.paki-tilted__card')!.style.transform).toBe('');
  });

  it.each([
    ['fora da tela', async (enter: (value: boolean) => Promise<void>) => enter(false)],
    ['com a aba oculta', async () => fakes.visibility.set(true)],
  ])('não processam quadros %s', async (_name, hide) => {
    const { fixture, root, enter } = await render();
    await enter();

    await hide(enter);
    await settle(fixture);

    expect(count(root, RUNNING)).toBe(0);
    drainFrames();
    expect(fakes.frames.pendingCount()).toBe(0);
    // O brilho é a única animação contínua pela WAAPI (Web Animations API).
    const shine = fakes.animate.animations.filter((item) =>
      item.element.classList.contains('paki-shiny__text'),
    );
    expect(shine.map((item) => item.playState)).toEqual(['paused']);
  });

  it('não deixam ouvintes, observers nem quadros ao serem destruídos', async () => {
    const added = vi.spyOn(document, 'addEventListener');
    const removed = vi.spyOn(document, 'removeEventListener');
    const prototype = document.defaultView!.MutationObserver.prototype;
    const observed = vi.spyOn(prototype, 'observe');
    const disconnected = vi.spyOn(prototype, 'disconnect');
    try {
      const { fixture, root, enter } = await render();
      await enter();
      point(root.querySelector('[pakimagnet]')!, 'pointermove', 'mouse');

      fixture.destroy();

      expect(fakes.intersection.activeCount()).toBe(0);
      expect(fakes.resize.activeCount()).toBe(0);
      drainFrames();
      expect(fakes.frames.pendingCount()).toBe(0);
      expect(fakes.media.list(REDUCED_MOTION_QUERY).listenerCount).toBe(0);
      expect(fakes.media.list(FINE_POINTER_QUERY).listenerCount).toBe(0);
      expect(fakes.animate.animations.filter((item) => item.playState === 'running')).toEqual([]);
      const gone = removed.mock.calls.map(([, listener]) => listener);
      const left = added.mock.calls.filter(([, listener]) => !gone.includes(listener));
      expect(left.map(([type]) => type)).toEqual([]);
      for (const observer of observed.mock.contexts) {
        expect(disconnected.mock.contexts).toContain(observer);
      }
    } finally {
      vi.restoreAllMocks();
    }
  });

  it('mostram o conteúdo utilizável em um navegador sem os recursos de animação', async () => {
    fakes.restore();
    // Restaurado, o jsdom não tem `matchMedia`, observers, `animate` nem `CSS.supports`.
    const { fixture, root } = await render();
    await settle(fixture);

    expectStill(root, () => []);
    expect(count(root, 'button')).toBe(BUTTONS.length);
    expect(errors).not.toHaveBeenCalled();
    fakes = installMotionFakes();
  });
});
