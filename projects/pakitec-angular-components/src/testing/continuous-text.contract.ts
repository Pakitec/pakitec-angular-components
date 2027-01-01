/** Testes comuns ao PakiShinyText e ao PakiGradientText. Fora do build da biblioteca. */
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { REDUCED_MOTION_QUERY, installFakeCssSupports, installMotionFakes } from './motion-fakes';
import { readableText, renderText, settle } from './text-entrance.contract';

export interface ContinuousTextContract {
  /** Classe do host enquanto a animação existe. */
  animatedClass: string;
  /** Situação da animação do host. */
  state(
    host: HTMLElement,
    fakes: ReturnType<typeof installMotionFakes>,
  ): 'static' | 'paused' | 'running';
}

export function describeContinuousText<T>(
  component: Type<T>,
  contract: ContinuousTextContract,
): void {
  describe('comportamento comum', () => {
    let fakes: ReturnType<typeof installMotionFakes>;

    beforeEach(() => (fakes = installMotionFakes()));
    afterEach(() => {
      TestBed.resetTestingModule();
      fakes.restore();
    });

    const render = async (inputs: Record<string, unknown> = {}) => {
      const result = await renderText(component, { text: 'Olá mundo', ...inputs });
      await settle(result.fixture);
      const state = () => contract.state(result.host, fakes);
      const see = async (intersecting: boolean) => {
        fakes.intersection.trigger(result.host, { intersecting });
        await settle(result.fixture);
      };
      return { ...result, state, see };
    };

    const expectStatic = (host: HTMLElement) => {
      expect(host.classList).not.toContain(contract.animatedClass);
      expect(host.textContent).toBe('Olá mundo');
      expect(fakes.intersection.activeCount()).toBe(0);
    };

    it('só se move na tela e com a aba visível', async () => {
      const { fixture, state, see } = await render();
      expect(state()).toBe('paused');

      await see(true);
      expect(state()).toBe('running');
      await see(false);
      expect(state()).toBe('paused');
      await see(true);
      fakes.visibility.set(true);
      await settle(fixture);
      expect(state()).toBe('paused');
      fakes.visibility.set(false);
      await settle(fixture);
      expect(state()).toBe('running');
    });

    it('lê o texto uma única vez e não cria alvo de foco', async () => {
      const { host, see } = await render();
      await see(true);

      expect(readableText(host)).toBe('Olá mundo');
      expect(host.hasAttribute('tabindex')).toBe(false);
      expect(host.querySelector('[tabindex], a, button, input')).toBeNull();
    });

    it('fica estático com movimento reduzido e retoma quando a preferência volta', async () => {
      fakes.media.set(REDUCED_MOTION_QUERY, true);
      const { fixture, host, state, see } = await render();
      expectStatic(host);

      fakes.media.set(REDUCED_MOTION_QUERY, false);
      await settle(fixture);
      await see(true);
      expect(state()).toBe('running');

      fakes.media.set(REDUCED_MOTION_QUERY, true);
      await settle(fixture);
      expectStatic(host);
      expect(state()).toBe('static');
    });

    it('fica estático quando desativado, inclusive durante o uso', async () => {
      const { fixture, host, state, see } = await render();
      await see(true);

      fixture.componentRef.setInput('animationDisabled', true);
      await settle(fixture);

      expectStatic(host);
      expect(state()).toBe('static');
    });

    it.each(['', '   '])('não mostra nem anima o texto "%s"', async (text) => {
      const { host, state } = await render({ text });

      expect(host.textContent!.trim()).toBe('');
      expect(state()).toBe('static');
      expect(fakes.intersection.activeCount()).toBe(0);
    });

    it('fica estático sem recorte de fundo no texto', async () => {
      const css = installFakeCssSupports((...args) => !args[0].includes('background-clip'));
      try {
        const { host, state } = await render();

        expectStatic(host);
        expect(state()).toBe('static');
      } finally {
        css.restore();
      }
    });

    it('fica estático sem IntersectionObserver', async () => {
      const targets = [globalThis, document.defaultView!] as object[];
      const originals = targets.map(
        (item) => Object.getOwnPropertyDescriptor(item, 'IntersectionObserver')!,
      );
      targets.forEach((item) =>
        Object.defineProperty(item, 'IntersectionObserver', {
          configurable: true,
          value: undefined,
        }),
      );
      try {
        const { host, state } = await render();

        expectStatic(host);
        expect(state()).toBe('static');
      } finally {
        targets.forEach((item, i) =>
          Object.defineProperty(item, 'IntersectionObserver', originals[i]),
        );
      }
    });

    it('libera observer, ouvinte e animação ao ser destruído', async () => {
      const removed = vi.spyOn(document, 'removeEventListener');
      const { fixture, see } = await render();
      await see(true);

      fixture.destroy();

      expect(fakes.intersection.activeCount()).toBe(0);
      expect(removed).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
      expect(fakes.animate.animations.every((item) => item.playState === 'idle')).toBe(true);
      removed.mockRestore();
    });
  });
}
