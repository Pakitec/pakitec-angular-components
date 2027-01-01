import { TestBed } from '@angular/core/testing';

import { describeContinuousText } from '../../../testing/continuous-text.contract';
import { installMotionFakes } from '../../../testing/motion-fakes';
import { renderText, settle } from '../../../testing/text-entrance.contract';
import { PakiShinyText } from './paki-shiny-text';

describe('PakiShinyText', () => {
  describeContinuousText(PakiShinyText, {
    animatedClass: 'paki-shiny--animated',
    state: (_host, fakes) => {
      const animation = fakes.animate.animations.at(-1);
      if (!animation || animation.playState === 'idle') return 'static';
      return animation.playState === 'running' ? 'running' : 'paused';
    },
  });

  describe('específico', () => {
    let fakes: ReturnType<typeof installMotionFakes>;

    beforeEach(() => (fakes = installMotionFakes()));
    afterEach(() => {
      TestBed.resetTestingModule();
      fakes.restore();
    });

    const render = async (inputs: Record<string, unknown> = {}) => {
      const result = await renderText(PakiShinyText, { text: 'Oi', ...inputs });
      await settle(result.fixture);
      return result;
    };
    const options = () => fakes.animate.animations.at(-1)!.options as KeyframeAnimationOptions;
    const offsets = () =>
      (fakes.animate.animations.at(-1)!.keyframes as Keyframe[]).map((frame) => frame.offset);

    it.each([
      [{}, 4000, 0, 0.75],
      [{ duration: 100 }, 2500, 0, 0.6],
      [{ duration: 99999, pause: 99999, delay: 99999 }, 40000, 10000, 0.5],
      [{ duration: NaN, pause: NaN, delay: NaN }, 4000, 0, 0.75],
      [{ pause: -1 }, 3000, 0, 1],
    ])('aplica os limites de tempo com %o', async (inputs, total, delay, passage) => {
      await render(inputs);

      expect(options()).toEqual({ duration: total, delay, iterations: Infinity });
      expect(offsets()).toEqual([0, passage, 1]);
    });

    it('recria a animação quando a duração muda', async () => {
      const { fixture } = await render();

      fixture.componentRef.setInput('duration', 2000);
      await settle(fixture);

      expect(fakes.animate.animations).toHaveLength(2);
      expect(fakes.animate.animations[0].playState).toBe('idle');
      expect(options().duration).toBe(3000);
    });

    it('aplica as cores válidas', async () => {
      const { host } = await render({ color: 'red', shineColor: 'blue' });

      expect(host.style.getPropertyValue('--paki-shiny-color')).toBe('red');
      expect(host.style.getPropertyValue('--paki-shiny-shine')).toBe('blue');
    });

    it('usa o padrão do tema com cor inválida', async () => {
      const { host } = await render({ color: 'invalid', shineColor: 'var(--nao-existe)' });

      expect(host.style.getPropertyValue('--paki-shiny-color')).toBe('');
      expect(host.style.getPropertyValue('--paki-shiny-shine')).toBe('');
    });

    it('não anima sem Element.animate', async () => {
      Object.defineProperty(Element.prototype, 'animate', {
        configurable: true,
        writable: true,
        value: undefined,
      });

      const { host } = await render();

      expect(host.classList).not.toContain('paki-shiny--animated');
      expect(host.textContent).toBe('Oi');
    });
  });
});
