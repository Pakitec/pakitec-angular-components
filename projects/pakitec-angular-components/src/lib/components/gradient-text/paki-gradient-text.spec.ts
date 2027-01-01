import { TestBed } from '@angular/core/testing';

import { describeContinuousText } from '../../../testing/continuous-text.contract';
import { installMotionFakes } from '../../../testing/motion-fakes';
import { renderText, settle } from '../../../testing/text-entrance.contract';
import { PakiGradientText } from './paki-gradient-text';

describe('PakiGradientText', () => {
  describeContinuousText(PakiGradientText, {
    animatedClass: 'paki-gradient--animated',
    state: (host) => {
      if (!host.classList.contains('paki-gradient--animated')) return 'static';
      return host.classList.contains('paki-gradient--running') ? 'running' : 'paused';
    },
  });

  describe('específico', () => {
    let fakes: ReturnType<typeof installMotionFakes>;

    beforeEach(() => (fakes = installMotionFakes()));
    afterEach(() => {
      TestBed.resetTestingModule();
      fakes.restore();
      document.documentElement.removeAttribute('data-theme');
    });

    const render = async (inputs: Record<string, unknown> = {}) => {
      const result = await renderText(PakiGradientText, { text: 'Oi', ...inputs });
      await settle(result.fixture);
      return result;
    };
    const property = (host: HTMLElement, name: string) =>
      host.style.getPropertyValue(`--paki-gradient-${name}`);

    it('usa o destaque de texto e a cor de informação por padrão', async () => {
      const { host } = await render();

      const stops = property(host, 'stops');
      expect(stops.match(/color-mix/g)).toHaveLength(2);
      expect(stops).toContain('var(--color-info-text, #155e75)');
    });

    it('fecha o ciclo com a primeira cor', async () => {
      const { host } = await render({ colors: ['red', 'blue'] });

      expect(property(host, 'stops')).toBe('red, blue, red');
    });

    it('usa só as 6 primeiras cores válidas', async () => {
      const { host } = await render({
        colors: ['red', 'invalid', 'blue', 'green', 'gold', 'navy', 'teal', 'plum'],
      });

      expect(property(host, 'stops')).toBe('red, blue, green, gold, navy, teal, red');
    });

    it.each([[[]], [['red']], [['red', 'invalid']], [['invalid', 'var(--nao-existe)']], [null]])(
      'usa o gradiente padrão do CSS com as cores %j',
      async (colors) => {
        const { host } = await render({ colors });

        expect(property(host, 'stops')).toBe('');
      },
    );

    it('valida as cores de novo na troca de tema', async () => {
      const { fixture, host } = await render({ colors: ['red', 'var(--cor-do-tema)'] });
      expect(property(host, 'stops')).toBe('');

      // O jsdom não herda variáveis da raiz; por isso a variável vai direto no host.
      host.style.setProperty('--cor-do-tema', 'blue');
      document.documentElement.setAttribute('data-theme', 'dark');
      // O MutationObserver avisa em uma microtarefa.
      await Promise.resolve();
      await settle(fixture);

      expect(property(host, 'stops')).toBe('red, var(--cor-do-tema), red');
    });

    it.each([
      [{}, '8000ms', '0ms'],
      [{ duration: 10, delay: -5 }, '3000ms', '0ms'],
      [{ duration: 99999, delay: 99999 }, '30000ms', '10000ms'],
      [{ duration: NaN, delay: NaN }, '8000ms', '0ms'],
    ])('aplica os limites de tempo com %o', async (inputs, duration, delay) => {
      const { host } = await render(inputs);

      expect(property(host, 'duration')).toBe(duration);
      expect(property(host, 'delay')).toBe(delay);
    });
  });
});
