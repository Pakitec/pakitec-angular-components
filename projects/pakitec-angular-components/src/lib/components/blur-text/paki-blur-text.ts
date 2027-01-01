import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { clampNumber } from '../../internal/motion/input-limits';
import { TEXT_ENTRANCE_TEMPLATE, PakiTextEntrance } from '../../internal/motion/text-entrance';
import type { PakiTextSplit } from '../../internal/motion/text-segments';

/**
 * Revela um texto de desfocado para nítido, em sequência.
 *
 * Anima uma vez, ao entrar na tela. Sem suporte a desfoque, o texto aparece só com fade.
 * Fica no estado final com movimento reduzido, texto com mais de 500 caracteres, texto
 * alterado ou navegador sem suporte a animação. A soma dos intervalos não passa de 2000 ms.
 *
 * @example
 * <p><paki-blur-text text="Seu próximo horário está confirmado" /></p>
 */
@Component({
  selector: 'paki-blur-text',
  template: TEXT_ENTRANCE_TEMPLATE,
  styleUrl: '../../internal/motion/text-entrance.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.paki-text--letter]': 'splitBy() === "letter"' },
})
export class PakiBlurText extends PakiTextEntrance {
  /** Separação em letras ou palavras. */
  readonly splitBy = input<PakiTextSplit>('word');
  /** Duração de cada parte, em ms. De 0 a 3000; 0 mostra o estado final. */
  readonly duration = input(700);
  /** Intervalo entre partes, em ms. De 0 a 500. */
  readonly stagger = input(80);
  /** Desfoque inicial, em px. De 0 a 20. */
  readonly blur = input(8);

  protected readonly defaultDuration = 700;
  protected readonly defaultStagger = 80;

  protected keyframes(): Keyframe[] {
    const radius = `blur(${clampNumber(this.blur(), 8, 0, 20)}px)`;
    if (!globalThis.CSS?.supports?.('filter', radius)) return [{ opacity: 0 }, { opacity: 1 }];
    return [
      { opacity: 0, filter: radius },
      { opacity: 1, filter: 'blur(0px)' },
    ];
  }
}
