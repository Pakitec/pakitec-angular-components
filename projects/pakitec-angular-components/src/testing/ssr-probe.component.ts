import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
} from '@angular/core';

import { observeActivity } from '../lib/internal/motion/continuous-activity';
import { injectFinePointer } from '../lib/internal/motion/fine-pointer';
import { injectFrameLoop } from '../lib/internal/motion/frame-loop';
import { observeInView } from '../lib/internal/motion/in-view';
import { clampNumber } from '../lib/internal/motion/input-limits';
import { injectReducedMotion } from '../lib/internal/motion/reduced-motion';
import { injectRenderOrigin } from '../lib/internal/motion/render-origin';
import { observeThemeChange, resolveThemeColor } from '../lib/internal/motion/theme-color';

/**
 * Componente de prova: usa toda a base de movimento, para o teste de SSR e hidratação
 * falhar se alguma parte dela tocar o navegador no servidor. Não é um item publicado.
 */
@Component({
  selector: 'paki-ssr-probe',
  template: `<p class="probe-text">{{ text() }}</p>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SsrProbe {
  readonly text = input.required<string>();
  readonly duration = input(500);

  readonly origin = injectRenderOrigin();
  readonly reducedMotion = injectReducedMotion();
  readonly finePointer = injectFinePointer();
  readonly loop = injectFrameLoop(() => {});
  /** Indica que o código de navegador rodou. */
  started = false;

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const stopInView = observeInView(host, () => {});
      const stopActivity = observeActivity(host, (active) => {
        if (active && !this.reducedMotion()) this.loop.start();
        else this.loop.stop();
      });
      const stopTheme = observeThemeChange(host.ownerDocument, () => {});
      resolveThemeColor('var(--color-accent)', host, '#4f46e5');
      clampNumber(this.duration(), 500, 0, 3000);
      this.started = true;
      destroyRef.onDestroy(() => {
        stopInView?.();
        stopActivity?.();
        stopTheme();
      });
    });
  }
}
