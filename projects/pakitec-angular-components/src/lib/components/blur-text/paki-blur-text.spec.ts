import { TestBed } from '@angular/core/testing';

import { installFakeCssSupports, installMotionFakes } from '../../../testing/motion-fakes';
import {
  describeTextEntrance,
  partsOf,
  readableText,
  renderText,
} from '../../../testing/text-entrance.contract';
import { PakiBlurText } from './paki-blur-text';

describe('PakiBlurText', () => {
  describeTextEntrance(PakiBlurText, { duration: 700, stagger: 80, splitBy: 'word' });

  describe('específico', () => {
    let fakes: ReturnType<typeof installMotionFakes>;

    beforeEach(() => (fakes = installMotionFakes()));
    afterEach(() => {
      TestBed.resetTestingModule();
      fakes.restore();
    });

    const play = async (inputs: Record<string, unknown>) => {
      const { host } = await renderText(PakiBlurText, inputs);
      fakes.intersection.trigger(host, { intersecting: true });
      return host;
    };
    const frames = () => fakes.animate.animations[0].keyframes as Keyframe[];

    it.each([
      [{}, 8],
      [{ blur: 90 }, 20],
      [{ blur: -1 }, 0],
    ])('parte do desfoque com %o', async (inputs, radius) => {
      await play({ text: 'Oi', ...inputs });

      expect(frames()).toEqual([
        { opacity: 0, filter: `blur(${radius}px)` },
        { opacity: 1, filter: 'blur(0px)' },
      ]);
    });

    it('usa só fade em navegador sem desfoque, com o texto legível', async () => {
      const css = installFakeCssSupports(() => false);
      try {
        const host = await play({ text: 'Oi mundo' });

        expect(frames()).toEqual([{ opacity: 0 }, { opacity: 1 }]);
        expect(readableText(host)).toBe('Oi mundo');
      } finally {
        css.restore();
      }
    });

    it('separa por letra quando pedido', async () => {
      const host = await play({ text: 'Oi', splitBy: 'letter' });

      expect(partsOf(host)).toEqual(['O', 'i']);
    });
  });
});
