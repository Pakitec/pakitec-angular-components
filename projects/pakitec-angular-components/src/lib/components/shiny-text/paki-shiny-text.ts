import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

import {
  injectColorValidator,
  injectContinuousMotion,
  supportsTextClip,
} from '../../internal/motion/continuous-text';
import { clampNumber } from '../../internal/motion/input-limits';
import { injectReducedMotion } from '../../internal/motion/reduced-motion';

/**
 * Brilho que atravessa o texto da esquerda para a direita, de forma contínua.
 *
 * Anima só com o item na tela e a aba visível. Com movimento reduzido, animação desativada
 * ou navegador sem suporte, mostra o texto sólido em `color`. Com os padrões, o contraste
 * segue o tema; com cores próprias, o contraste é responsabilidade da aplicação.
 *
 * @example
 * <h2><paki-shiny-text text="Novidades da semana" /></h2>
 */
@Component({
  selector: 'paki-shiny-text',
  template: '<span #content class="paki-shiny__text">{{ text() }}</span>',
  styleUrl: './paki-shiny-text.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.paki-shiny--animated]': 'animated()',
    '[style.--paki-shiny-color]': 'appliedColor()',
    '[style.--paki-shiny-shine]': 'appliedShine()',
  },
})
export class PakiShinyText {
  /** Texto exibido, sempre como texto puro. Vazio não mostra nada. */
  readonly text = input.required<string>();
  /** Cor do texto. Inválida usa a cor padrão do tema. */
  readonly color = input('var(--color-text-secondary)');
  /** Cor do brilho. Inválida usa a cor padrão do tema. */
  readonly shineColor = input('var(--color-text-primary)');
  /** Duração de uma passagem, em ms. De 1500 a 20000. */
  readonly duration = input(3000);
  /** Pausa entre passagens, em ms. De 0 a 20000. */
  readonly pause = input(1000);
  /** Atraso antes da primeira passagem, em ms. De 0 a 10000. */
  readonly delay = input(0);
  /** Desativa a animação e mostra o texto sólido. */
  readonly animationDisabled = input(false);

  protected readonly appliedColor = signal<string | null>(null);
  protected readonly appliedShine = signal<string | null>(null);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');
  private readonly reducedMotion = injectReducedMotion();
  private readonly motion = injectContinuousMotion(
    computed(
      () =>
        !this.reducedMotion() &&
        !this.animationDisabled() &&
        !!this.text().trim() &&
        typeof this.host.animate === 'function' &&
        supportsTextClip(this.host),
    ),
  );
  protected readonly animated = computed(() => this.motion() !== 'static');
  private readonly animation = signal<Animation | null>(null);

  constructor() {
    const validColor = injectColorValidator();
    afterRenderEffect(() => {
      this.appliedColor.set(validColor(this.color()));
      this.appliedShine.set(validColor(this.shineColor()));
    });

    effect((onCleanup) => {
      if (!this.animated()) return;
      const duration = clampNumber(this.duration(), 3000, 1500, 20000);
      const total = duration + clampNumber(this.pause(), 1000, 0, 20000);
      // A pausa é o trecho final do ciclo, com o brilho fora do texto.
      const animation = this.content().nativeElement.animate(
        [
          { backgroundPosition: '150% 0', offset: 0 },
          { backgroundPosition: '-50% 0', offset: duration / total },
          { backgroundPosition: '-50% 0', offset: 1 },
        ],
        {
          duration: total,
          delay: clampNumber(this.delay(), 0, 0, 10000),
          iterations: Infinity,
        },
      );
      // Nasce parada: o atraso só conta com o item na tela.
      animation.pause();
      this.animation.set(animation);
      onCleanup(() => {
        animation.cancel();
        this.animation.set(null);
      });
    });

    effect(() => {
      const animation = this.animation();
      if (this.motion() === 'running') animation?.play();
      else animation?.pause();
    });
  }
}
