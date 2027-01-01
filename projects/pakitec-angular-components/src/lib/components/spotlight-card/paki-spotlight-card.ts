import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';

import { injectColorValidator } from '../../internal/motion/continuous-text';
import { injectHoverSurface } from '../../internal/motion/hover-surface';
import { clampNumber } from '../../internal/motion/input-limits';

/**
 * Card que recebe qualquer conteúdo e mostra uma luz sob o cursor.
 *
 * A luz fica atrás do conteúdo e não captura cliques. Só aparece com mouse ou caneta. Em
 * toque, com movimento reduzido ou animação desativada, o card é comum. Com cor própria, o
 * contraste é responsabilidade da aplicação.
 *
 * @example
 * <paki-spotlight-card><h3>Plano</h3><button type="button">Assinar</button></paki-spotlight-card>
 */
@Component({
  selector: 'paki-spotlight-card',
  template: '<span class="paki-spotlight__light" aria-hidden="true"></span><ng-content />',
  styleUrl: './paki-spotlight-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.--paki-spotlight-color]': 'color()',
    '[style.--paki-spotlight-size]': 'diameter()',
    '[style.--paki-spotlight-duration]': 'fade()',
  },
})
export class PakiSpotlightCard {
  /** Cor da luz. Inválida usa o padrão: destaque com 15% de opacidade. */
  readonly spotlightColor = input(
    'color-mix(in srgb, var(--color-accent, #4f46e5) 15%, transparent)',
  );
  /** Diâmetro da luz, em px. De 50 a 800. */
  readonly spotlightSize = input(300);
  /** Duração do aparecer e do sumir, em ms. De 0 a 1000. */
  readonly duration = input(200);
  /** Desativa a luz. */
  readonly animationDisabled = input(false);

  /** `null` usa a cor padrão do CSS, também no servidor. */
  protected readonly color = signal<string | null>(null);
  protected readonly diameter = computed(
    () => `${clampNumber(this.spotlightSize(), 300, 50, 800)}px`,
  );
  protected readonly fade = computed(() => `${clampNumber(this.duration(), 200, 0, 1000)}ms`);

  constructor() {
    const style = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.style;
    const validColor = injectColorValidator();
    afterRenderEffect(() => this.color.set(validColor(this.spotlightColor())));

    injectHoverSurface({
      disabled: this.animationDisabled,
      move: ({ x, y }) => {
        style.setProperty('--paki-spotlight-x', `${x}px`);
        style.setProperty('--paki-spotlight-y', `${y}px`);
      },
    });
  }
}
