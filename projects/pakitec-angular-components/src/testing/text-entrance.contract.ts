/** Testes comuns ao PakiSplitText e ao PakiBlurText. Fora do build da biblioteca. */
import { Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { REDUCED_MOTION_QUERY, installMotionFakes } from './motion-fakes';

type Fakes = ReturnType<typeof installMotionFakes>;

export interface TextEntranceContract {
  duration: number;
  stagger: number;
  /** Separação padrão do item. */
  splitBy: 'letter' | 'word';
}

/** Cria o item, aplica as entradas e espera o primeiro ciclo de renderização. */
export async function renderText<T>(component: Type<T>, inputs: Record<string, unknown>) {
  const fixture = TestBed.createComponent(component);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  await settle(fixture);
  const host = fixture.nativeElement as HTMLElement;
  return { fixture, host };
}

export async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
}

export const partsOf = (host: Element) =>
  Array.from(host.querySelectorAll('.paki-text__part'), (part) => part.textContent);

/** Texto que o leitor de tela lê: tudo, menos o que tem `aria-hidden`. */
export function readableText(host: Element): string {
  const copy = host.cloneNode(true) as Element;
  copy.querySelectorAll('[aria-hidden="true"]').forEach((node) => node.remove());
  return copy.textContent ?? '';
}

const isFinal = (host: Element, text: string) => {
  expect(partsOf(host)).toEqual([]);
  expect(host.classList).not.toContain('paki-text--pending');
  expect(host.textContent).toBe(text);
};

export function describeTextEntrance<T>(component: Type<T>, contract: TextEntranceContract): void {
  describe('comportamento comum', () => {
    let fakes: Fakes;

    beforeEach(() => (fakes = installMotionFakes()));
    afterEach(() => {
      TestBed.resetTestingModule();
      fakes.restore();
    });

    const render = (inputs: Record<string, unknown>) => renderText(component, inputs);
    const enter = (host: Element) => fakes.intersection.trigger(host, { intersecting: true });
    const delays = () =>
      fakes.animate.animations.map((item) => (item.options as KeyframeAnimationOptions).delay!);
    const durations = () =>
      fakes.animate.animations.map((item) => (item.options as KeyframeAnimationOptions).duration);

    it('espera entrar na tela, com o texto escondido e sem partes', async () => {
      const { host } = await render({ text: 'Olá mundo' });

      expect(host.classList).toContain('paki-text--pending');
      expect(partsOf(host)).toEqual([]);

      fakes.intersection.trigger(host, { intersecting: true, visibleHeight: 10 });
      expect(fakes.animate.animations).toHaveLength(0);
    });

    it('anima em sequência, lê o texto uma vez e termina no texto simples', async () => {
      const { fixture, host } = await render({ text: 'Olá mundo' });

      enter(host);

      expect(host.classList).not.toContain('paki-text--pending');
      expect(readableText(host)).toBe('Olá mundo');
      expect(host.querySelectorAll('.paki-text__word')).toHaveLength(2);
      const count = partsOf(host).length;
      expect(count).toBe(contract.splitBy === 'letter' ? 8 : 2);
      expect(delays()).toEqual(Array.from({ length: count }, (_, i) => i * contract.stagger));
      expect(durations()).toEqual(Array(count).fill(contract.duration));

      fakes.animate.animations.forEach((animation) => animation.finish());
      await Promise.all(fakes.animate.animations.map((animation) => animation.finished));
      await settle(fixture);

      isFinal(host, 'Olá mundo');
      expect(fakes.intersection.activeCount()).toBe(0);
    });

    it('anima uma única vez', async () => {
      const { host } = await render({ text: 'Olá' });

      enter(host);
      const count = fakes.animate.animations.length;
      enter(host);

      expect(fakes.animate.animations).toHaveLength(count);
    });

    it('não separa nem anima emojis pela metade', async () => {
      const { host } = await render({ text: 'é 👨‍👩‍👧', splitBy: 'letter' });

      enter(host);

      expect(partsOf(host)).toEqual(['é', '👨‍👩‍👧']);
    });

    it.each(['', '   '])('não mostra nada com o texto "%s"', async (text) => {
      const { host } = await render({ text });

      expect(host.textContent!.trim()).toBe('');
      expect(host.classList).not.toContain('paki-text--pending');
      expect(fakes.intersection.activeCount()).toBe(0);
    });

    it('anima 500 caracteres, contando cada emoji como um', async () => {
      const { host } = await render({ text: '👍'.repeat(500), splitBy: 'letter' });

      enter(host);

      expect(fakes.animate.animations).toHaveLength(500);
      expect(Math.max(...delays())).toBeCloseTo(2000);
    });

    it('mostra 501 caracteres no estado final', async () => {
      const text = 'a'.repeat(501);
      const { host } = await render({ text });

      isFinal(host, text);
      expect(fakes.intersection.activeCount()).toBe(0);
    });

    it('limita a soma dos intervalos a 2000 ms', async () => {
      const { host } = await render({ text: 'a b c d e f g h i j k', stagger: 500 });

      enter(host);

      expect(Math.max(...delays())).toBeCloseTo(2000);
    });

    it('aplica atraso e limites de duração, intervalo e atraso', async () => {
      const { host } = await render({ text: 'a b', duration: 9000, stagger: 900, delay: 99999 });

      enter(host);

      expect(durations()).toEqual([3000, 3000]);
      expect(delays()).toEqual([10000, 10500]);
    });

    it('usa o padrão com número não finito', async () => {
      const { host } = await render({ text: 'a b', duration: NaN, stagger: NaN, delay: NaN });

      enter(host);

      expect(durations()).toEqual([contract.duration, contract.duration]);
      expect(delays()).toEqual([0, contract.stagger]);
    });

    it('mostra o estado final com duração 0', async () => {
      const { host } = await render({ text: 'Olá', duration: 0 });

      isFinal(host, 'Olá');
      expect(fakes.intersection.activeCount()).toBe(0);
    });

    it.each(['antes de entrar na tela', 'durante a animação'])(
      'mostra o texto alterado no estado final, %s',
      async (moment) => {
        const { fixture, host } = await render({ text: 'Antigo' });
        if (moment === 'durante a animação') enter(host);
        const count = fakes.animate.animations.length;

        fixture.componentRef.setInput('text', 'Novo texto');
        await settle(fixture);
        enter(host);

        isFinal(host, 'Novo texto');
        expect(fakes.animate.animations).toHaveLength(count);
        expect(fakes.animate.animations.every((item) => item.playState === 'idle')).toBe(true);
      },
    );

    it('não anima com movimento reduzido', async () => {
      fakes.media.set(REDUCED_MOTION_QUERY, true);

      const { host } = await render({ text: 'Olá' });

      isFinal(host, 'Olá');
      expect(fakes.intersection.activeCount()).toBe(0);
    });

    it('vai ao estado final quando o movimento reduzido é ligado, sem repetir depois', async () => {
      const { fixture, host } = await render({ text: 'Olá' });
      enter(host);

      fakes.media.set(REDUCED_MOTION_QUERY, true);
      await settle(fixture);
      isFinal(host, 'Olá');

      const count = fakes.animate.animations.length;
      fakes.media.set(REDUCED_MOTION_QUERY, false);
      await settle(fixture);
      enter(host);

      isFinal(host, 'Olá');
      expect(fakes.animate.animations).toHaveLength(count);
    });

    it('não anima quando desativado', async () => {
      const { host } = await render({ text: 'Olá', animationDisabled: true });

      isFinal(host, 'Olá');
      expect(fakes.intersection.activeCount()).toBe(0);
    });

    it('vai ao estado final quando é desativado durante a espera', async () => {
      const { fixture, host } = await render({ text: 'Olá' });

      fixture.componentRef.setInput('animationDisabled', true);
      await settle(fixture);

      isFinal(host, 'Olá');
      expect(fakes.intersection.activeCount()).toBe(0);
    });

    it('não esconde o texto com a aba oculta', async () => {
      fakes.visibility.set(true);

      const { host } = await render({ text: 'Olá' });

      isFinal(host, 'Olá');
    });

    it('vai ao estado final quando a aba fica oculta', async () => {
      const { fixture, host } = await render({ text: 'Olá' });
      enter(host);

      fakes.visibility.set(true);
      await settle(fixture);

      isFinal(host, 'Olá');
    });

    it.each([
      ['IntersectionObserver', () => globalThis, 'IntersectionObserver'],
      ['Element.animate', () => Element.prototype, 'animate'],
      ['Intl.Segmenter', () => Intl, 'Segmenter'],
    ])('fica no estado final sem %s', async (_name, target, property) => {
      const object = target() as object;
      const targets = object === globalThis ? [object, document.defaultView!] : [object];
      const originals = targets.map((item) => Object.getOwnPropertyDescriptor(item, property)!);
      targets.forEach((item) =>
        Object.defineProperty(item, property, { configurable: true, value: undefined }),
      );
      try {
        const { host } = await render({ text: 'Olá' });

        isFinal(host, 'Olá');
      } finally {
        targets.forEach((item, i) => Object.defineProperty(item, property, originals[i]));
      }
    });

    it('não cria alvo de foco', async () => {
      const { host } = await render({ text: 'Olá' });
      enter(host);

      expect(host.hasAttribute('tabindex')).toBe(false);
      expect(host.querySelector('[tabindex], a, button, input')).toBeNull();
    });

    it('libera observer, ouvinte de visibilidade e animações ao ser destruído', async () => {
      const removed = vi.spyOn(document, 'removeEventListener');
      const waiting = await render({ text: 'Olá' });
      waiting.fixture.destroy();

      expect(fakes.intersection.activeCount()).toBe(0);
      expect(removed).toHaveBeenCalledWith('visibilitychange', expect.any(Function));

      const running = await render({ text: 'Olá' });
      enter(running.host);
      running.fixture.destroy();

      expect(fakes.animate.animations.length).toBeGreaterThan(0);
      expect(fakes.animate.animations.every((item) => item.playState === 'idle')).toBe(true);
      removed.mockRestore();
    });
  });
}
