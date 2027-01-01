import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectorRef,
  DestroyRef,
  Directive,
  ElementRef,
  PLATFORM_ID,
  Signal,
  afterNextRender,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';

import { observeInView } from './in-view';
import { clampNumber } from './input-limits';
import { injectReducedMotion } from './reduced-motion';
import { injectRenderOrigin } from './render-origin';
import { PakiTextSplit, PakiTextWord, segmentText } from './text-segments';

const MAX_CHARACTERS = 500;
const MAX_STAGGER_SUM = 2000;
const PENDING_CLASS = 'paki-text--pending';

/**
 * Template dos textos em sequência. O texto completo é o que o leitor de tela lê; as
 * partes animadas são decorativas. Sem espaços entre as tags, que virariam texto.
 */
export const TEXT_ENTRANCE_TEMPLATE =
  '<span [class.paki-text__full--hidden]="words()">{{ text() }}</span>' +
  '@if (words(); as list) {<span aria-hidden="true">' +
  '@for (word of list; track $index) {{{ word.space }}<span class="paki-text__word">' +
  '@for (part of word.parts; track $index) {<span class="paki-text__part">{{ part }}</span>}' +
  '</span>}</span>}';

/**
 * Entrada em sequência de um texto, uma única vez, quando ele aparece na tela.
 *
 * O template mostra o estado final. O item só esconde o texto no navegador, depois de
 * confirmar preferência de movimento e suporte, e volta ao texto simples ao terminar.
 */
@Directive()
export abstract class PakiTextEntrance {
  /** Texto exibido, sempre como texto puro. Vazio não mostra nada. */
  readonly text = input.required<string>();
  /** Atraso antes da primeira parte, em ms. De 0 a 10000. */
  readonly delay = input(0);
  /** Desativa a animação e mostra o texto no estado final. */
  readonly animationDisabled = input(false);

  /** Separação em letras ou palavras. */
  abstract readonly splitBy: Signal<PakiTextSplit>;
  /** Duração de cada parte, em ms. */
  abstract readonly duration: Signal<number>;
  /** Intervalo entre o início de duas partes, em ms. */
  abstract readonly stagger: Signal<number>;

  /** Partes em animação. `null` fora da animação: só o texto simples existe. */
  protected readonly words = signal<PakiTextWord[] | null>(null);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly changes = inject(ChangeDetectorRef);
  private readonly origin = injectRenderOrigin();
  private readonly reducedMotion = injectReducedMotion();

  /** Texto e separação vistos ao iniciar. `null` antes do início no navegador. */
  private initial: string | null = null;
  private done = false;
  private animations: Animation[] = [];
  private stopInView: (() => void) | null = null;
  private stopVisibility: (() => void) | null = null;

  constructor() {
    const destroyRef = inject(DestroyRef);
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;

    effect(() => {
      const blocked = this.reducedMotion() || this.animationDisabled();
      const current = this.key();
      untracked(() => {
        if (this.initial !== null && (blocked || current !== this.initial)) this.finish();
      });
    });
    afterNextRender(() => this.prepare());
    destroyRef.onDestroy(() => this.release());
  }

  /** Quadros inicial e final de cada parte. */
  protected abstract keyframes(): Keyframe[];

  private key(): string {
    return `${this.splitBy()}|${this.text()}`;
  }

  private effectiveDuration(): number {
    return clampNumber(this.duration(), this.defaultDuration, 0, 3000);
  }

  /** Padrão de `duration`, usado quando o valor recebido não é um número. */
  protected abstract readonly defaultDuration: number;
  /** Padrão de `stagger`, usado quando o valor recebido não é um número. */
  protected abstract readonly defaultStagger: number;

  private prepare(): void {
    this.initial = this.key();
    const document = this.host.ownerDocument;
    const segments = segmentText(this.text(), this.splitBy());

    if (
      this.reducedMotion() ||
      this.animationDisabled() ||
      this.effectiveDuration() === 0 ||
      document.hidden ||
      typeof this.host.animate !== 'function' ||
      !segments?.words.length ||
      segments.length > MAX_CHARACTERS
    ) {
      this.done = true;
      return;
    }

    // Item vindo do servidor já foi pintado: só a primeira observação diz se pode esconder.
    let awaitingPosition = this.origin === 'hydrated';
    this.stopInView = observeInView(this.host, ({ visible, intersecting }) => {
      if (this.done) return;
      if (awaitingPosition) {
        awaitingPosition = false;
        if (intersecting) this.finish();
        else this.host.classList.add(PENDING_CLASS);
      } else if (visible) {
        this.play(segments.words);
      }
    });
    if (!this.stopInView) {
      this.done = true;
      return;
    }

    if (!awaitingPosition) this.host.classList.add(PENDING_CLASS);

    // Aba oculta não processa animações; o texto não pode ficar invisível.
    const onVisibility = () => {
      if (document.hidden) this.finish();
    };
    document.addEventListener('visibilitychange', onVisibility);
    this.stopVisibility = () => document.removeEventListener('visibilitychange', onVisibility);
  }

  private play(words: PakiTextWord[]): void {
    this.stopInView?.();
    this.stopInView = null;

    this.words.set(words);
    // As partes precisam existir no DOM antes de receber a animação.
    this.changes.detectChanges();

    const parts = this.host.querySelectorAll<HTMLElement>('.paki-text__part');
    const interval = Math.min(
      clampNumber(this.stagger(), this.defaultStagger, 0, 500),
      MAX_STAGGER_SUM / Math.max(1, parts.length - 1),
    );
    const delay = clampNumber(this.delay(), 0, 0, 10000);
    const keyframes = this.keyframes();
    const duration = this.effectiveDuration();

    this.animations = Array.from(parts, (part, index) =>
      part.animate(keyframes, {
        duration,
        delay: delay + index * interval,
        easing: 'ease-out',
        // Mantém o quadro inicial durante o atraso.
        fill: 'backwards',
      }),
    );
    this.host.classList.remove(PENDING_CLASS);

    Promise.all(this.animations.map((animation) => animation.finished)).then(
      () => this.finish(),
      // Rejeição significa cancelamento, já tratado por quem cancelou.
      () => {},
    );
  }

  /** Vai ao estado final, sem volta. */
  private finish(): void {
    if (this.done) return;
    this.release();
    this.host.classList.remove(PENDING_CLASS);
    this.words.set(null);
  }

  private release(): void {
    this.done = true;
    this.stopInView?.();
    this.stopVisibility?.();
    this.stopInView = this.stopVisibility = null;
    this.animations.forEach((animation) => animation.cancel());
    this.animations = [];
  }
}
