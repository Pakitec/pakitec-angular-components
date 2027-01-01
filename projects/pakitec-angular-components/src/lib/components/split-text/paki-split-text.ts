import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { clampNumber } from '../../internal/motion/input-limits';
import { TEXT_ENTRANCE_TEMPLATE, PakiTextEntrance } from '../../internal/motion/text-entrance';
import type { PakiTextSplit } from '../../internal/motion/text-segments';

/**
 * Entrada escalonada de um texto, por letra ou por palavra: cada parte sobe até o lugar.
 *
 * Anima uma vez, ao entrar na tela. Fica no estado final com movimento reduzido, texto com
 * mais de 500 caracteres, texto alterado ou navegador sem suporte. A soma dos intervalos
 * não passa de 2000 ms. A cor é a do texto ao redor; a semântica (título, parágrafo) é
 * da aplicação.
 *
 * @example
 * <h1><paki-split-text text="Agenda da semana" /></h1>
 */
@Component({
  selector: 'paki-split-text',
  template: TEXT_ENTRANCE_TEMPLATE,
  styleUrl: '../../internal/motion/text-entrance.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.paki-text--letter]': 'splitBy() === "letter"' },
})
export class PakiSplitText extends PakiTextEntrance {
  /** Separação em letras ou palavras. */
  readonly splitBy = input<PakiTextSplit>('letter');
  /** Duração de cada parte, em ms. De 0 a 3000; 0 mostra o estado final. */
  readonly duration = input(500);
  /** Intervalo entre partes, em ms. De 0 a 500. */
  readonly stagger = input(40);
  /** Distância da subida, em px. De 0 a 100. */
  readonly offsetY = input(16);

  protected readonly defaultDuration = 500;
  protected readonly defaultStagger = 40;

  protected keyframes(): Keyframe[] {
    const offset = clampNumber(this.offsetY(), 16, 0, 100);
    return [
      { opacity: 0, transform: `translateY(${offset}px)` },
      { opacity: 1, transform: 'translateY(0)' },
    ];
  }
}
