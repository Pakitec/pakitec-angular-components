import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { REDUCED_MOTION_QUERY, installMotionFakes } from '../../../testing/motion-fakes';
import { settle } from '../../../testing/text-entrance.contract';
import { PakiMagnet } from '../magnet/paki-magnet';
import { PakiReveal, PakiRevealEffect } from './paki-reveal';

@Component({
  imports: [PakiReveal],
  template: `<div
    pakiReveal
    style="transform: rotate(2deg)"
    [revealEffect]="effect()"
    [revealDuration]="duration()"
    [revealDelay]="delay()"
    [revealDistance]="distance()"
    [revealBlur]="blur()"
    [revealRepeat]="repeat()"
    [revealDisabled]="disabled()"
  >
    <button type="button">Ação</button>
  </div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly effect = signal<PakiRevealEffect>('up');
  readonly duration = signal(600);
  readonly delay = signal(0);
  readonly distance = signal(24);
  readonly blur = signal(8);
  readonly repeat = signal(false);
  readonly disabled = signal(false);
}

@Component({
  imports: [PakiReveal],
  // O atributo simula o host que o servidor renderizou.
  template: '<div pakiReveal data-paki-ssr>Bloco</div>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HydratedHost {}

@Component({
  imports: [PakiReveal, PakiMagnet],
  template: '<button type="button" pakiReveal pakiMagnet style="transform: scale(2)">Ir</button>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BothHost {}

describe('PakiReveal', () => {
  let fakes: ReturnType<typeof installMotionFakes>;

  beforeEach(() => (fakes = installMotionFakes()));
  afterEach(() => {
    TestBed.resetTestingModule();
    fakes.restore();
  });

  const active = () => fakes.animate.animations.filter((item) => item.playState !== 'idle');
  const options = (item: { options?: unknown }) => item.options as KeyframeAnimationOptions;
  /** O bloco está escondido à espera da entrada. */
  const held = () => active().length === 1 && options(active()[0]).fill === 'forwards';

  const render = async (inputs: Partial<Record<keyof Host, unknown>> = {}) => {
    const fixture = TestBed.createComponent(Host);
    for (const [name, value] of Object.entries(inputs)) {
      (fixture.componentInstance[name as keyof Host] as { set(v: unknown): void }).set(value);
    }
    await settle(fixture);
    const element = (fixture.nativeElement as HTMLElement).querySelector('div')!;
    const see = (intersecting: boolean, visibleHeight?: number) =>
      fakes.intersection.trigger(element, { intersecting, visibleHeight });
    return { fixture, element, see };
  };

  const finish = async (fixture: ComponentFixture<unknown>) => {
    const running = active();
    running.forEach((item) => item.finish());
    await Promise.all(running.map((item) => item.finished));
    await settle(fixture);
  };

  it('esconde o bloco até 20% ficar visível e não grava estilos', async () => {
    const { element, see } = await render();
    expect(held()).toBe(true);

    see(true, 10);
    expect(held()).toBe(true);
    expect(element.style.cssText).toBe('transform: rotate(2deg);');
  });

  it('anima a subida somando ao transform e termina no estado final', async () => {
    const { fixture, element, see } = await render();

    see(true);
    const [fade, move] = active();
    expect(fade.keyframes).toEqual([{ opacity: 0 }, { opacity: '1' }]);
    expect(options(fade).composite).toBeUndefined();
    expect(move.keyframes).toEqual([
      { transform: 'translate(0px, 24px)' },
      { transform: 'translate(0px, 0px)' },
    ]);
    expect(options(move)).toMatchObject({ composite: 'add', duration: 600, delay: 0 });

    await finish(fixture);
    expect(active()).toEqual([]);
    expect(element.style.cssText).toBe('transform: rotate(2deg);');
    expect(fakes.intersection.activeCount()).toBe(0);
  });

  it.each([
    ['down', 'translate(0px, -24px)'],
    ['left', 'translate(24px, 0px)'],
    ['right', 'translate(-24px, 0px)'],
  ])('move no efeito %s', async (effect, transform) => {
    const { see } = await render({ effect });
    see(true);
    expect(active()[1].keyframes).toContainEqual({ transform });
  });

  it('só faz fade no efeito fade e desfoca no efeito blur', async () => {
    const fade = await render({ effect: 'fade' });
    fade.see(true);
    expect(active()).toHaveLength(1);
    fade.fixture.destroy();

    const blur = await render({ effect: 'blur', blur: 99 });
    blur.see(true);
    expect(active()[1].keyframes).toEqual([{ filter: 'blur(20px)' }, { filter: 'blur(0px)' }]);
  });

  it('aplica limites e padrão', async () => {
    const { see } = await render({ duration: 9000, delay: 99999, distance: NaN });
    see(true);

    expect(options(active()[0])).toMatchObject({ duration: 3000, delay: 10000 });
    expect(active()[1].keyframes).toContainEqual({ transform: 'translate(0px, 24px)' });
  });

  it('corta o excesso lateral no pai só durante o efeito', async () => {
    const { fixture, element, see } = await render({ effect: 'left' });
    const parent = element.parentElement!;
    expect(parent.style.overflowX).toBe('');

    see(true);
    expect(parent.style.overflowX).toBe('clip');
    await finish(fixture);
    expect(parent.style.overflowX).toBe('');
  });

  it('mostra o estado final quando o foco entra no bloco', async () => {
    const { element, see } = await render();

    element
      .querySelector('button')!
      .dispatchEvent(new document.defaultView!.FocusEvent('focusin', { bubbles: true }));
    see(true);

    expect(active()).toEqual([]);
    expect(fakes.intersection.activeCount()).toBe(0);
    expect(element.hasAttribute('tabindex')).toBe(false);
  });

  it('não repete por padrão', async () => {
    const { fixture, see } = await render();
    see(true);
    await finish(fixture);
    const count = fakes.animate.animations.length;

    see(false);
    see(true);

    expect(fakes.animate.animations).toHaveLength(count);
  });

  it('repete só depois de sair totalmente da tela', async () => {
    const { fixture, see } = await render({ repeat: true });
    see(true);
    await finish(fixture);

    see(true, 5);
    expect(active()).toEqual([]);
    see(false);
    expect(held()).toBe(true);
    see(true);
    expect(active()).toHaveLength(2);
  });

  it('rearma ao terminar quando o bloco já saiu da tela', async () => {
    const { fixture, see } = await render({ repeat: true });
    see(true);
    see(false);
    await finish(fixture);

    expect(held()).toBe(true);
  });

  it.each([
    ['desativado', { disabled: true }],
    ['com duração 0', { duration: 0 }],
  ])('fica no estado final %s', async (_name, inputs) => {
    await render(inputs);

    expect(fakes.animate.animations).toEqual([]);
    expect(fakes.intersection.activeCount()).toBe(0);
  });

  it('fica no estado final com movimento reduzido ou aba oculta', async () => {
    fakes.media.set(REDUCED_MOTION_QUERY, true);
    await render();
    fakes.media.set(REDUCED_MOTION_QUERY, false);
    fakes.visibility.set(true);
    await render();

    expect(fakes.animate.animations).toEqual([]);
  });

  it.each(['movimento reduzido', 'desativação', 'aba oculta'])(
    'vai ao estado final de imediato com %s durante o uso, sem repetir',
    async (reason) => {
      const { fixture, see } = await render();
      see(true);

      if (reason === 'movimento reduzido') fakes.media.set(REDUCED_MOTION_QUERY, true);
      if (reason === 'desativação') fixture.componentInstance.disabled.set(true);
      if (reason === 'aba oculta') fakes.visibility.set(true);
      await settle(fixture);
      expect(active()).toEqual([]);

      fakes.media.set(REDUCED_MOTION_QUERY, false);
      fixture.componentInstance.disabled.set(false);
      fakes.visibility.set(false);
      await settle(fixture);
      see(true);
      expect(active()).toEqual([]);
    },
  );

  it.each([
    [true, false],
    [false, true],
  ])('item hidratado visível=%s esconde=%s', async (visible, hidden) => {
    const fixture = TestBed.createComponent(HydratedHost);
    await settle(fixture);
    expect(active()).toEqual([]);

    const element = (fixture.nativeElement as HTMLElement).querySelector('div')!;
    fakes.intersection.trigger(element, { intersecting: visible });

    expect(held()).toBe(hidden);
  });

  it.each([
    ['IntersectionObserver', () => [globalThis, document.defaultView!]],
    ['animate', () => [Element.prototype]],
  ])('não esconde o bloco sem %s', async (property, targets) => {
    const items = [...new Set<object>(targets())];
    const originals = items.map((item) => Object.getOwnPropertyDescriptor(item, property)!);
    items.forEach((item) =>
      Object.defineProperty(item, property, { configurable: true, value: undefined }),
    );
    try {
      await render();
      expect(fakes.animate.animations).toEqual([]);
    } finally {
      items.forEach((item, i) => Object.defineProperty(item, property, originals[i]));
    }
  });

  it('libera observer, ouvintes e animações ao ser destruído', async () => {
    const removed = vi.spyOn(document, 'removeEventListener');
    const { fixture, see } = await render({ effect: 'left' });
    see(true);

    fixture.destroy();

    expect(active()).toEqual([]);
    expect(fakes.intersection.activeCount()).toBe(0);
    expect(removed).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
    removed.mockRestore();
  });

  it('funciona com o Magnet no mesmo elemento, sem mudar o transform da aplicação', async () => {
    const fixture = TestBed.createComponent(BothHost);
    await settle(fixture);
    const button = (fixture.nativeElement as HTMLElement).querySelector('button')!;
    button.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 40 }) as DOMRect;
    fakes.intersection.trigger(button, { intersecting: true });

    const move = new document.defaultView!.MouseEvent('pointermove', { clientX: 60, clientY: 20 });
    Object.defineProperty(move, 'pointerType', { value: 'mouse' });
    document.dispatchEvent(move);

    expect(button.style.translate).toBe('3px 0px');
    expect(button.style.transform).toBe('scale(2)');
    expect(options(active()[1]).composite).toBe('add');
    await finish(fixture);
    expect(button.style.translate).toBe('3px 0px');
  });
});
