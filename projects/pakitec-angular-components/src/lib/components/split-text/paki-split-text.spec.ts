import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { installMotionFakes } from '../../../testing/motion-fakes';
import {
  describeTextEntrance,
  partsOf,
  renderText,
} from '../../../testing/text-entrance.contract';
import { PakiSplitText } from './paki-split-text';

// O atributo simula o host marcado pelo servidor, antes da criação do componente.
@Component({
  imports: [PakiSplitText],
  template: '<paki-split-text data-paki-ssr text="Do servidor" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class FromServer {}

describe('PakiSplitText', () => {
  describeTextEntrance(PakiSplitText, { duration: 500, stagger: 40, splitBy: 'letter' });

  describe('específico', () => {
    let fakes: ReturnType<typeof installMotionFakes>;

    beforeEach(() => (fakes = installMotionFakes()));
    afterEach(() => {
      TestBed.resetTestingModule();
      fakes.restore();
    });

    const frames = () => fakes.animate.animations[0].keyframes as Keyframe[];

    it.each([
      [{}, 16],
      [{ offsetY: 500 }, 100],
      [{ offsetY: -5 }, 0],
    ])('sobe cada parte com %o', async (inputs, offset) => {
      const { host } = await renderText(PakiSplitText, { text: 'Oi', ...inputs });

      fakes.intersection.trigger(host, { intersecting: true });

      expect(frames()).toEqual([
        { opacity: 0, transform: `translateY(${offset}px)` },
        { opacity: 1, transform: 'translateY(0)' },
      ]);
    });

    it('separa por palavra quando pedido', async () => {
      const { host } = await renderText(PakiSplitText, { text: 'Oi mundo', splitBy: 'word' });

      fakes.intersection.trigger(host, { intersecting: true });

      expect(partsOf(host)).toEqual(['Oi', 'mundo']);
      expect(host.textContent).toBe('Oi mundoOi mundo');
    });

    it('mantém no estado final o item do servidor já visível', async () => {
      const fixture = TestBed.createComponent(FromServer);
      await fixture.whenStable();
      const host = fixture.nativeElement.querySelector('paki-split-text') as HTMLElement;
      expect(host.classList).not.toContain('paki-text--pending');

      // Qualquer parte visível basta, mesmo abaixo do gatilho.
      fakes.intersection.trigger(host, { intersecting: true, visibleHeight: 5 });
      fakes.intersection.trigger(host, { intersecting: true });

      expect(host.classList).not.toContain('paki-text--pending');
      expect(fakes.animate.animations).toHaveLength(0);
      expect(fakes.intersection.activeCount()).toBe(0);
    });

    it('anima o item do servidor que estava fora da tela', async () => {
      const fixture = TestBed.createComponent(FromServer);
      await fixture.whenStable();
      const host = fixture.nativeElement.querySelector('paki-split-text') as HTMLElement;

      fakes.intersection.trigger(host, { intersecting: false });
      expect(host.classList).toContain('paki-text--pending');
      fakes.intersection.trigger(host, { intersecting: true });

      expect(fakes.animate.animations.length).toBeGreaterThan(0);
    });
  });
});
