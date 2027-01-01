import {
  ChangeDetectionStrategy,
  Component,
  afterRenderEffect,
  computed,
  input,
  signal,
} from '@angular/core';

import { injectColorValidator, injectContinuousMotion } from '../../internal/motion/continuous-text';
import { clampNumber } from '../../internal/motion/input-limits';
import { injectReducedMotion } from '../../internal/motion/reduced-motion';

const MIN_COLORS = 2;
const MAX_COLORS = 5;

/**
 * Fundo decorativo em gradientes fluidos, atrás do conteúdo projetado.
 *
 * O tamanho segue o conteúdo ou o tamanho definido pela aplicação; sem altura, não mostra
 * decoração. A decoração não captura cliques e o leitor de tela a ignora. Anima só com o
 * item na tela e a aba visível. Com movimento reduzido ou animação desativada, os
 * gradientes ficam parados. O contraste é garantido só com as cores e a intensidade padrão.
 *
 * @example
 * <paki-aurora><h2>Plano profissional</h2></paki-aurora>
 */
@Component({
  selector: 'paki-aurora',
  template: `<div class="paki-aurora__background" aria-hidden="true">
      <span class="paki-aurora__light"></span>
      <span class="paki-aurora__light"></span>
      <span class="paki-aurora__light"></span>
      <span class="paki-aurora__light"></span>
      <span class="paki-aurora__light"></span>
    </div>
    <ng-content />`,
  styleUrl: './paki-aurora.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.paki-aurora--animated]': 'motion() !== "static"',
    '[class.paki-aurora--running]': 'motion() === "running"',
    '[style.--paki-aurora-color-1]': 'colorAt(0)',
    '[style.--paki-aurora-color-2]': 'colorAt(1)',
    '[style.--paki-aurora-color-3]': 'colorAt(2)',
    '[style.--paki-aurora-color-4]': 'colorAt(3)',
    '[style.--paki-aurora-color-5]': 'colorAt(4)',
    '[style.--paki-aurora-duration]': 'cycle()',
    '[style.--paki-aurora-intensity]': 'opacity()',
  },
})
export class PakiAurora {
  /**
   * Cores dos gradientes. De 2 a 5 cores válidas; acima disso, valem as 5 primeiras. Com
   * menos de 2 válidas, usa o padrão: destaque, informação e destaque suave.
   */
  readonly colors = input<string[]>([
    'var(--color-accent, #4f46e5)',
    'var(--info-500, #0891b2)',
    'var(--color-accent-tint, #eef0ff)',
  ]);
  /** Duração de um ciclo, em ms. De 6000 a 60000. */
  readonly duration = input(12000);
  /** Opacidade máxima da decoração. De 0 a 0.6. */
  readonly intensity = input(0.15);
  /** Desativa a animação e mantém os gradientes parados. */
  readonly animationDisabled = input(false);

  /** `null` usa as cores padrão do CSS, também no servidor. */
  private readonly palette = signal<string[] | null>(null);
  protected readonly cycle = computed(
    () => `${clampNumber(this.duration(), 12000, 6000, 60000)}ms`,
  );
  protected readonly opacity = computed(() => clampNumber(this.intensity(), 0.15, 0, 0.6));

  private readonly reducedMotion = injectReducedMotion();
  protected readonly motion = injectContinuousMotion(
    computed(() => !this.reducedMotion() && !this.animationDisabled()),
  );

  constructor() {
    const validColor = injectColorValidator();
    afterRenderEffect(() => {
      const received: unknown = this.colors();
      const valid = (Array.isArray(received) ? received : [])
        .map(validColor)
        .filter((color): color is string => color !== null)
        .slice(0, MAX_COLORS);
      this.palette.set(valid.length < MIN_COLORS ? null : valid);
    });
  }

  /** Repete as cores em ciclo para preencher as cinco luzes. */
  protected colorAt(index: number): string | null {
    const palette = this.palette();
    return palette ? palette[index % palette.length] : null;
  }
}
