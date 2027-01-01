import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  untracked,
  viewChild,
} from '@angular/core';

import { injectFrameLoop } from '../../internal/motion/frame-loop';
import { observeInView } from '../../internal/motion/in-view';
import { clampNumber } from '../../internal/motion/input-limits';
import { injectReducedMotion } from '../../internal/motion/reduced-motion';
import { injectRenderOrigin } from '../../internal/motion/render-origin';

const DEFAULT_LOCALE = 'pt-BR';
const DEFAULT_DURATION = 2000;
const EMPTY_VALUE = '—';
const LIVE_CLASS = 'paki-count-up--live';

/** Contagem em andamento. `begin` é o tempo do laço, em ms, em que o número começa a mudar. */
interface Run {
  start: number;
  end: number;
  begin: number;
}

function validLocale(locale: string): string {
  try {
    return Intl.NumberFormat.supportedLocalesOf(locale).length ? locale : DEFAULT_LOCALE;
  } catch {
    // Etiqueta mal formada lança `RangeError`.
    return DEFAULT_LOCALE;
  }
}

/**
 * Contador que vai de um número inicial até o valor final formatado.
 *
 * Conta por tempo decorrido, uma vez, ao entrar na tela. Depois disso, uma troca de `value`
 * conta do número exibido até o novo; fora da tela, mostra o novo valor de imediato. Mostra o
 * valor final com movimento reduzido, animação desativada, aba oculta, duração 0 ou
 * navegador sem suporte. Valor inválido mostra `—`, sem prefixo e sufixo.
 *
 * O leitor de tela lê só o valor final; os números intermediários são decorativos.
 *
 * @example
 * <paki-count-up [value]="1234.5" [decimals]="2" prefix="R$ " />
 */
@Component({
  selector: 'paki-count-up',
  template:
    '<span class="paki-count-up__value">{{ finalText() }}</span>' +
    '<span #live class="paki-count-up__live" aria-hidden="true"></span>',
  styleUrl: './paki-count-up.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PakiCountUp {
  /** Valor final. Vazio, não numérico ou infinito mostra `—`. */
  readonly value = input.required<number | null | undefined>();
  /** Número inicial da contagem. Aceita valor maior que `value` (ordem decrescente). */
  readonly from = input(0);
  /** Duração da contagem, em ms. De 0 a 10000; 0 mostra o valor final. */
  readonly duration = input(DEFAULT_DURATION);
  /** Atraso antes da primeira contagem, em ms. De 0 a 10000. */
  readonly delay = input(0);
  /** Casas decimais. De 0 a 6. */
  readonly decimals = input(0);
  /** Texto antes do número. */
  readonly prefix = input('');
  /** Texto depois do número. */
  readonly suffix = input('');
  /** Localidade da formatação. Inválida usa `pt-BR`. */
  readonly locale = input(DEFAULT_LOCALE);
  /** Usa o separador de milhar. */
  readonly useGrouping = input(true);
  /** Desativa a animação e mostra o valor final. */
  readonly animationDisabled = input(false);

  /** `NaN` representa o valor inválido. */
  private readonly target = computed(() =>
    clampNumber(this.value(), NaN, -Number.MAX_VALUE, Number.MAX_VALUE),
  );
  private readonly formatter = computed(() => {
    const digits = Math.trunc(clampNumber(this.decimals(), 0, 0, 6));
    return new Intl.NumberFormat(validLocale(this.locale()), {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
      useGrouping: this.useGrouping(),
    });
  });
  protected readonly finalText = computed(() =>
    Number.isNaN(this.target()) ? EMPTY_VALUE : this.format(this.target()),
  );

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly live = viewChild.required<ElementRef<HTMLElement>>('live');
  private readonly origin = injectRenderOrigin();
  private readonly reducedMotion = injectReducedMotion();
  private readonly loop = injectFrameLoop((elapsed) => this.onFrame(elapsed));

  private initialized = false;
  /** A entrada na tela já ocorreu, ou foi dispensada. Não se repete. */
  private entered = false;
  private onScreen = false;
  /** Item vindo do servidor já foi pintado: só a primeira observação diz se pode contar. */
  private awaitingPosition = false;
  /** Número exibido. `NaN` com valor inválido. */
  private displayed = NaN;
  private run: Run | null = null;
  private elapsed = 0;
  private stopInView: (() => void) | null = null;

  constructor() {
    const destroyRef = inject(DestroyRef);
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;

    effect(() => {
      this.target();
      this.formatter();
      this.prefix();
      this.suffix();
      this.from();
      this.duration();
      this.reducedMotion();
      this.animationDisabled();
      untracked(() => {
        if (this.initialized) this.sync();
      });
    });
    afterNextRender(() => this.prepare(destroyRef));
  }

  private prepare(destroyRef: DestroyRef): void {
    this.initialized = true;
    this.awaitingPosition = this.origin === 'hydrated';
    this.stopInView = observeInView(this.host, ({ visible, intersecting }) =>
      this.onView(visible, intersecting),
    );

    const document = this.host.ownerDocument;
    // Aba oculta não processa quadros; o número não pode ficar no meio da contagem.
    const onVisibility = () => {
      if (document.hidden) this.complete();
    };
    document.addEventListener('visibilitychange', onVisibility);
    destroyRef.onDestroy(() => {
      this.stopInView?.();
      document.removeEventListener('visibilitychange', onVisibility);
    });

    this.sync();
  }

  /** Ajusta o número exibido às entradas atuais. */
  private sync(): void {
    const target = this.target();
    if (Number.isNaN(target)) {
      this.showFinal();
      return;
    }
    if (
      this.reducedMotion() ||
      this.animationDisabled() ||
      this.effectiveDuration() === 0 ||
      this.host.ownerDocument.hidden ||
      !this.stopInView
    ) {
      this.complete();
      return;
    }

    if (!this.entered) {
      if (this.awaitingPosition) this.displayed = target;
      else this.render(this.startNumber());
    } else if (this.run) {
      if (this.run.end !== target) {
        // Segue do número exibido, com duração completa e o atraso que ainda restar.
        this.count(this.displayed, target, Math.max(0, this.run.begin - this.elapsed));
      } else {
        this.render(this.displayed);
      }
    } else if (target !== this.displayed) {
      const start = Number.isNaN(this.displayed) ? this.startNumber() : this.displayed;
      if (this.onScreen) this.count(start, target, 0);
      else this.showFinal();
    }
  }

  private onView(visible: boolean, intersecting: boolean): void {
    this.onScreen = intersecting;
    if (this.entered) return;

    if (this.awaitingPosition) {
      this.awaitingPosition = false;
      // Já visível na hidratação: permanece no estado final.
      if (intersecting) this.complete();
      else this.sync();
      return;
    }
    if (!visible) return;

    this.entered = true;
    const target = this.target();
    if (!Number.isNaN(target)) {
      this.count(this.startNumber(), target, clampNumber(this.delay(), 0, 0, 10000));
    }
  }

  private count(start: number, end: number, delay: number): void {
    if (!this.loop.running) {
      this.loop.reset();
      this.elapsed = 0;
    }
    this.run = { start, end, begin: this.elapsed + delay };
    this.render(start);
    if (!this.loop.start()) this.showFinal();
  }

  private onFrame(elapsed: number): void {
    this.elapsed = elapsed;
    if (!this.run) return;
    const { start, end, begin } = this.run;
    const progress = (elapsed - begin) / this.effectiveDuration();
    if (progress <= 0) return;
    if (progress >= 1) {
      this.showFinal();
      return;
    }
    // Desaceleração cúbica: avança sempre no mesmo sentido, sem passar do valor final.
    const eased = 1 - (1 - progress) ** 3;
    // A soma ponderada não transborda com números muito grandes.
    this.render(start * (1 - eased) + end * eased);
  }

  /** Vai ao estado final e dispensa a entrada. */
  private complete(): void {
    this.entered = true;
    this.showFinal();
  }

  /** Escreve um número intermediário direto no DOM, fora da detecção de mudanças. */
  private render(number: number): void {
    this.displayed = number;
    this.live().nativeElement.textContent = this.format(number);
    this.host.classList.add(LIVE_CLASS);
  }

  private showFinal(): void {
    this.loop.stop();
    this.run = null;
    this.displayed = this.target();
    this.host.classList.remove(LIVE_CLASS);
    this.live().nativeElement.textContent = '';
  }

  private format(number: number): string {
    const formatter = this.formatter();
    const half = 0.5 * 10 ** -formatter.resolvedOptions().maximumFractionDigits!;
    // Evita "-0" quando o número arredonda para zero.
    const rounded = Math.abs(number) < half ? 0 : number;
    return `${this.prefix()}${formatter.format(rounded)}${this.suffix()}`;
  }

  private effectiveDuration(): number {
    return clampNumber(this.duration(), DEFAULT_DURATION, 0, 10000);
  }

  private startNumber(): number {
    return clampNumber(this.from(), 0, -Number.MAX_VALUE, Number.MAX_VALUE);
  }
}
