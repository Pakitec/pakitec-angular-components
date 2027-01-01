import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  viewChild,
} from '@angular/core';

import { PakiHoverPosition, injectHoverSurface } from '../../internal/motion/hover-surface';
import { clampNumber } from '../../internal/motion/input-limits';

// Distância do observador, em px. Valores menores exageram a perspectiva.
const PERSPECTIVE = 1000;

/**
 * Card que inclina em 3D conforme a posição do cursor, com brilho opcional.
 *
 * Só inclina com mouse ou caneta. Em toque, com movimento reduzido ou animação desativada,
 * o card fica plano e sem brilho. O brilho não captura cliques.
 *
 * @example
 * <paki-tilted-card [maxTilt]="6"><h3>Plano</h3></paki-tilted-card>
 */
@Component({
  selector: 'paki-tilted-card',
  template: `<div #card class="paki-tilted__card">
    <ng-content />
    @if (glare()) {
      <span class="paki-tilted__glare" aria-hidden="true"></span>
    }
  </div>`,
  styleUrl: './paki-tilted-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.--paki-tilted-duration]': 'returnTime()',
    '[style.--paki-tilted-glare-opacity]': 'shine()',
  },
})
export class PakiTiltedCard {
  /** Maior inclinação, em graus. De 0 a 20. */
  readonly maxTilt = input(10);
  /** Escala com o cursor sobre o card. De 1 a 1.1. */
  readonly scale = input(1.02);
  /** Mostra o brilho sob o cursor. */
  readonly glare = input(true);
  /** Opacidade do brilho. De 0 a 0.5. Acima do padrão, confira o contraste. */
  readonly glareOpacity = input(0.1);
  /** Duração do retorno à posição plana, em ms. De 0 a 1000. */
  readonly duration = input(300);
  /** Desativa a inclinação e o brilho. */
  readonly animationDisabled = input(false);

  protected readonly returnTime = computed(() => `${clampNumber(this.duration(), 300, 0, 1000)}ms`);
  protected readonly shine = computed(() => clampNumber(this.glareOpacity(), 0.1, 0, 0.5));

  private readonly card = viewChild.required<ElementRef<HTMLElement>>('card');

  constructor() {
    injectHoverSurface({
      disabled: this.animationDisabled,
      move: (position) => this.tilt(position),
      leave: () => (this.card().nativeElement.style.transform = ''),
    });
  }

  private tilt({ x, y, width, height }: PakiHoverPosition): void {
    const max = clampNumber(this.maxTilt(), 10, 0, 20);
    // De -1 (borda esquerda ou superior) a 1 (borda direita ou inferior).
    const horizontal = clampNumber((x / width) * 2 - 1, 0, -1, 1);
    const vertical = clampNumber((y / height) * 2 - 1, 0, -1, 1);
    const round = (value: number) => Math.round(value * 100) / 100 || 0;
    const style = this.card().nativeElement.style;
    // O lado sob o cursor se afasta, como se fosse pressionado.
    style.transform =
      `perspective(${PERSPECTIVE}px) rotateX(${round(-vertical * max)}deg) ` +
      `rotateY(${round(horizontal * max)}deg) ` +
      `scale(${clampNumber(this.scale(), 1.02, 1, 1.1)})`;
    style.setProperty('--paki-tilted-x', `${x}px`);
    style.setProperty('--paki-tilted-y', `${y}px`);
  }
}
