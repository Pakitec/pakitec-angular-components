import { isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  Directive,
  ElementRef,
  PLATFORM_ID,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';

import { injectFinePointer, isHoverPointer } from '../../internal/motion/fine-pointer';
import { clampNumber } from '../../internal/motion/input-limits';
import { PakiPointerTracker } from '../../internal/motion/pointer-tracker';
import { injectReducedMotion } from '../../internal/motion/reduced-motion';

const DISABLED = ':disabled, [disabled], [aria-disabled="true"]';
const DEFAULT_DURATION = 300;

/** Deslocamento aplicado, em px, e os valores para desfazê-lo. */
interface Pull {
  x: number;
  y: number;
  /** `style.translate` antes do efeito. */
  inline: string;
  /** `translate` definido pela aplicação, já calculado. */
  base: string;
}

/** Separa os eixos do `translate` calculado. `calc()` contém espaços. */
function axes(value: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let part = '';
  for (const char of value) {
    if (char === '(') depth++;
    if (char === ')') depth--;
    if (char === ' ' && !depth) {
      parts.push(part);
      part = '';
    } else part += char;
  }
  parts.push(part);
  return parts.filter((item) => item && item !== 'none');
}

/** Soma o deslocamento ao `translate` da aplicação. */
function compose(base: string, x: number, y: number): string {
  const [baseX, baseY, baseZ] = axes(base);
  const sum = (axis: string | undefined, offset: number) =>
    axis ? `calc(${axis} + ${offset}px)` : `${offset}px`;
  return [sum(baseX, x), sum(baseY, y), baseZ].filter(Boolean).join(' ');
}

/**
 * Atrai o elemento na direção do cursor próximo.
 *
 * Usa a propriedade CSS `translate`: não muda o espaço ocupado, não toca em `transform` e
 * soma o `translate` da aplicação. O elemento fica parado quando está desabilitado, em toque,
 * com movimento reduzido ou com `magnetDisabled`. Elemento `inline` não se desloca no CSS.
 *
 * @example
 * <button type="button" pakiMagnet [magnetStrength]="0.5">Salvar</button>
 */
@Directive({ selector: '[pakiMagnet]' })
export class PakiMagnet {
  /** Fração da distância entre o cursor e o centro. De 0 a 1. */
  readonly magnetStrength = input(0.3);
  /** Alcance além das bordas, em px. De 0 a 200. */
  readonly magnetRadius = input(80);
  /** Maior deslocamento, em px. De 0 a 24. */
  readonly magnetMaxOffset = input(12);
  /** Duração do retorno, em ms. De 0 a 1000. */
  readonly magnetDuration = input(DEFAULT_DURATION);
  /** Desativa o efeito e devolve o elemento à posição original. */
  readonly magnetDisabled = input(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private pull: Pull | null = null;
  private returning: Animation | null = null;
  private stop: (() => void) | null = null;

  constructor() {
    const destroyRef = inject(DestroyRef);
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;

    const tracker = inject(PakiPointerTracker);
    const reducedMotion = injectReducedMotion();
    const finePointer = injectFinePointer();

    effect(() => {
      const active = !reducedMotion() && finePointer() && !this.magnetDisabled();
      untracked(() => (active ? this.enable(tracker) : this.disable()));
    });
    destroyRef.onDestroy(() => this.disable());
  }

  private enable(tracker: PakiPointerTracker): void {
    if (this.stop) return;
    const unsubscribe = tracker.subscribe((event) => this.onPointer(event));

    // Desabilitar sem mover o mouse também devolve o elemento ao lugar.
    const Observer = this.host.ownerDocument.defaultView?.MutationObserver;
    const mutations = Observer
      ? new Observer(() => {
          if (this.isDisabled()) this.release(false);
        })
      : null;
    mutations?.observe(this.host, {
      subtree: true,
      attributeFilter: ['disabled', 'aria-disabled'],
    });

    this.stop = () => {
      unsubscribe();
      mutations?.disconnect();
    };
  }

  private disable(): void {
    this.stop?.();
    this.stop = null;
    this.release(false);
  }

  private isDisabled(): boolean {
    const host = this.host;
    // Um componente pode guardar o controle no único filho, como um botão interno.
    const only = host.children.length === 1 ? host.firstElementChild : null;
    return host.matches(DISABLED) || !!only?.matches(DISABLED) || !!host.closest('[inert]');
  }

  private onPointer(event: PointerEvent | null): void {
    if (!event) {
      if (this.pull) this.release(true);
      return;
    }
    if (!isHoverPointer(event) || this.isDisabled()) {
      this.release(false);
      return;
    }

    const rect = this.restingRect();
    const left = rect.left - (this.pull?.x ?? 0);
    const top = rect.top - (this.pull?.y ?? 0);
    const distance = Math.hypot(
      Math.max(left - event.clientX, 0, event.clientX - left - rect.width),
      Math.max(top - event.clientY, 0, event.clientY - top - rect.height),
    );

    let x = 0;
    let y = 0;
    if (rect.width && rect.height && distance <= clampNumber(this.magnetRadius(), 80, 0, 200)) {
      const strength = clampNumber(this.magnetStrength(), 0.3, 0, 1);
      x = (event.clientX - left - rect.width / 2) * strength;
      y = (event.clientY - top - rect.height / 2) * strength;
      // O máximo vale para o comprimento do deslocamento, não para cada eixo.
      const length = Math.hypot(x, y);
      const max = clampNumber(this.magnetMaxOffset(), 12, 0, 24);
      const scale = length > max ? max / length : 1;
      x = Math.round(x * scale * 100) / 100;
      y = Math.round(y * scale * 100) / 100;
    }

    if (x || y) this.apply(x, y);
    else this.release(true);
  }

  private apply(x: number, y: number): void {
    const style = this.host.style;
    if (!this.pull) {
      // O retorno em andamento falsearia o `translate` calculado da aplicação.
      this.cancelReturn();
      const view = this.host.ownerDocument.defaultView!;
      this.pull = {
        x,
        y,
        inline: style.translate ?? '',
        base: view.getComputedStyle(this.host).translate || 'none',
      };
    }
    this.pull.x = x;
    this.pull.y = y;
    style.translate = compose(this.pull.base, x, y);
  }

  private release(animated: boolean): void {
    if (!animated) this.cancelReturn();
    const pull = this.pull;
    if (!pull) return;

    this.pull = null;
    const from = this.host.style.translate;
    this.host.style.translate = pull.inline;

    const duration = clampNumber(this.magnetDuration(), DEFAULT_DURATION, 0, 1000);
    if (!animated || !duration || typeof this.host.animate !== 'function') return;
    const to = pull.base === 'none' ? '0px' : pull.base;
    this.returning = this.host.animate([{ translate: from }, { translate: to }], {
      duration,
      easing: 'ease-out',
    });
  }

  /**
   * Mede o elemento sem o retorno em andamento, que falsearia a posição original.
   * O retorno continua de onde estava: um movimento fora do alcance não pode interrompê-lo.
   */
  private restingRect(): DOMRect {
    const returning = this.returning;
    if (returning?.playState !== 'running') return this.host.getBoundingClientRect();

    // Tudo acontece antes da próxima pintura, então a pausa na animação não aparece.
    const time = returning.currentTime;
    returning.cancel();
    const rect = this.host.getBoundingClientRect();
    returning.play();
    returning.currentTime = time;
    return rect;
  }

  private cancelReturn(): void {
    this.returning?.cancel();
    this.returning = null;
  }
}
