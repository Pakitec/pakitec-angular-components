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

import {
  injectColorValidator,
  injectContinuousMotion,
  supportsTextClip,
} from '../../internal/motion/continuous-text';
import { clampNumber } from '../../internal/motion/input-limits';
import { injectReducedMotion } from '../../internal/motion/reduced-motion';

const MIN_COLORS = 2;
const MAX_COLORS = 6;

/**
 * Gradiente com as cores do tema que se move dentro do texto, de forma contínua.
 *
 * Anima só com o item na tela e a aba visível. Com movimento reduzido ou animação
 * desativada, o gradiente fica parado. Sem gradiente em texto, usa a cor de destaque de
 * texto, sólida. Com cores próprias, o contraste é responsabilidade da aplicação.
 *
 * @example
 * <h2><paki-gradient-text text="Plano profissional" /></h2>
 */
@Component({
  selector: 'paki-gradient-text',
  template: '<span class="paki-gradient__text">{{ text() }}</span>',
  styleUrl: './paki-gradient-text.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.paki-gradient--animated]': 'motion() !== "static"',
    '[class.paki-gradient--running]': 'motion() === "running"',
    '[style.--paki-gradient-stops]': 'stops()',
    '[style.--paki-gradient-duration]': 'cycle()',
    '[style.--paki-gradient-delay]': 'startDelay()',
  },
})
export class PakiGradientText {
  /** Texto exibido, sempre como texto puro. Vazio não mostra nada. */
  readonly text = input.required<string>();
  /**
   * Cores do gradiente. De 2 a 6 cores válidas; acima disso, valem as 6 primeiras.
   * Com menos de 2 válidas, usa o padrão: destaque de texto, informação e destaque.
   */
  readonly colors = input<string[]>([
    'color-mix(in srgb, var(--color-accent, #4f46e5) 80%, var(--color-text-primary, #12131a))',
    'var(--color-info-text, #155e75)',
    'color-mix(in srgb, var(--color-accent, #4f46e5) 80%, var(--color-text-primary, #12131a))',
  ]);
  /** Duração de um ciclo, em ms. De 3000 a 30000. */
  readonly duration = input(8000);
  /** Atraso antes do primeiro ciclo, em ms. De 0 a 10000. */
  readonly delay = input(0);
  /** Desativa a animação e mantém o gradiente parado. */
  readonly animationDisabled = input(false);

  /** `null` usa o gradiente padrão do CSS, também no servidor. */
  protected readonly stops = signal<string | null>(null);
  protected readonly cycle = computed(
    () => `${clampNumber(this.duration(), 8000, 3000, 30000)}ms`,
  );
  protected readonly startDelay = computed(() => `${clampNumber(this.delay(), 0, 0, 10000)}ms`);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly reducedMotion = injectReducedMotion();
  protected readonly motion = injectContinuousMotion(
    computed(
      () =>
        !this.reducedMotion() &&
        !this.animationDisabled() &&
        !!this.text().trim() &&
        supportsTextClip(this.host),
    ),
  );

  constructor() {
    const validColor = injectColorValidator();
    // Uma cor inválida anularia o gradiente inteiro e o texto sumiria.
    afterRenderEffect(() => {
      const received: unknown = this.colors();
      const valid = (Array.isArray(received) ? received : [])
        .map(validColor)
        .filter((color): color is string => color !== null)
        .slice(0, MAX_COLORS);
      if (valid.length < MIN_COLORS) {
        this.stops.set(null);
        return;
      }
      // Repetir a primeira cor no fim evita um salto entre os ciclos.
      if (valid.at(-1) !== valid[0]) valid.push(valid[0]);
      this.stops.set(valid.join(', '));
    });
  }
}
