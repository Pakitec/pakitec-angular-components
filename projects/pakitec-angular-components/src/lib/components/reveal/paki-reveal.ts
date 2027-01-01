import { isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  Directive,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';

import { observeInView } from '../../internal/motion/in-view';
import { clampNumber } from '../../internal/motion/input-limits';
import { injectReducedMotion } from '../../internal/motion/reduced-motion';
import { injectRenderOrigin } from '../../internal/motion/render-origin';

/** Efeito de revelação. Todos incluem fade; a direção é a do movimento do bloco. */
export type PakiRevealEffect = 'fade' | 'blur' | 'up' | 'down' | 'left' | 'right';

/**
 * `checking`: item hidratado, à espera da primeira posição. `waiting`: escondido.
 * `shown`: estado final.
 */
type RevealState = 'idle' | 'checking' | 'waiting' | 'playing' | 'shown';

const DEFAULT_DURATION = 600;

/** Deslocamento inicial de cada direção, em múltiplos da distância. */
function offsets(effectName: string): [number, number] | null {
  switch (effectName) {
    case 'fade':
    case 'blur':
      return null;
    case 'down':
      return [0, -1];
    case 'left':
      return [1, 0];
    case 'right':
      return [-1, 0];
    default:
      return [0, 1];
  }
}

/**
 * Revela um bloco quando ele entra na tela.
 *
 * O bloco só é escondido no navegador, depois de confirmar preferência e suporte. Mostra o
 * estado final com movimento reduzido, `revealDisabled`, duração 0, aba oculta, foco dentro
 * do bloco ou navegador sem suporte. Bloco já visível na hidratação não anima.
 *
 * Anima com a WAAPI (Web Animations API) e não grava estilos no elemento. O `transform` e o
 * `filter` da aplicação continuam válidos, porque a animação soma a eles. Durante um efeito
 * lateral, o elemento pai recebe `overflow-x: clip` para não criar rolagem horizontal.
 *
 * @example
 * <section pakiReveal revealEffect="left" [revealDelay]="200">...</section>
 */
@Directive({ selector: '[pakiReveal]' })
export class PakiReveal {
  /** Efeito. `up` significa que o bloco sobe até o lugar. Valor desconhecido usa `up`. */
  readonly revealEffect = input<PakiRevealEffect>('up');
  /** Duração, em ms. De 0 a 3000; 0 mostra o estado final. */
  readonly revealDuration = input(DEFAULT_DURATION);
  /** Atraso antes do efeito, em ms. De 0 a 10000. */
  readonly revealDelay = input(0);
  /** Distância percorrida nos efeitos de direção, em px. De 0 a 100. */
  readonly revealDistance = input(24);
  /** Desfoque inicial do efeito `blur`, em px. De 0 a 20. */
  readonly revealBlur = input(8);
  /** Repete o efeito depois que o bloco sai totalmente da tela. */
  readonly revealRepeat = input(false);
  /** Desativa a animação e mostra o estado final. */
  readonly revealDisabled = input(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly origin = injectRenderOrigin();
  private readonly reducedMotion = injectReducedMotion();
  private readonly blocked = computed(
    () => this.reducedMotion() || this.revealDisabled() || this.duration() === 0,
  );

  private state: RevealState = 'idle';
  private intersecting = false;
  private animations: Animation[] = [];
  private unclip: (() => void) | null = null;
  private stopInView: (() => void) | null = null;

  constructor() {
    const destroyRef = inject(DestroyRef);
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;

    effect(() => {
      const blocked = this.blocked();
      const repeat = this.revealRepeat();
      untracked(() => this.sync(blocked, repeat));
    });
    afterNextRender(() => this.prepare(destroyRef));
  }

  private prepare(destroyRef: DestroyRef): void {
    const host = this.host;
    const document = host.ownerDocument;
    if (typeof host.animate !== 'function' || !document.defaultView?.IntersectionObserver) return;

    const onFocus = () => this.show();
    // Aba oculta não processa animações; o bloco não pode ficar invisível.
    const onVisibility = () => {
      if (document.hidden && this.state !== 'idle') this.show();
    };
    host.addEventListener('focusin', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    destroyRef.onDestroy(() => {
      host.removeEventListener('focusin', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
      this.clear();
      this.disconnect();
    });

    if (this.mustShow()) {
      this.state = 'shown';
      if (this.revealRepeat()) this.observe();
    } else if (this.origin === 'hydrated') {
      this.state = 'checking';
      this.observe();
    } else {
      this.observe();
      this.hold();
    }
  }

  private sync(blocked: boolean, repeat: boolean): void {
    if (this.state === 'idle') return;
    if (blocked && this.state !== 'shown') this.show();
    else if (this.state === 'shown') {
      if (repeat) this.observe();
      else this.disconnect();
    }
  }

  private mustShow(): boolean {
    const document = this.host.ownerDocument;
    return this.blocked() || document.hidden || this.host.contains(document.activeElement);
  }

  private observe(): void {
    this.stopInView ??= observeInView(this.host, ({ visible, intersecting }) => {
      this.intersecting = intersecting;
      if (this.state === 'checking') {
        // Já visível na hidratação: permanece no estado final.
        if (intersecting) this.show();
        else this.hold();
      } else if (this.state === 'waiting') {
        if (visible) this.play();
      } else if (this.state === 'shown' && !intersecting && this.revealRepeat()) {
        this.hold();
      }
    });
  }

  /** Esconde o bloco com uma animação parada, sem tocar nos estilos da aplicação. */
  private hold(): void {
    if (this.mustShow()) {
      this.show();
      return;
    }
    this.clear();
    this.state = 'waiting';
    this.animations = [this.host.animate([{ opacity: 0 }, { opacity: 0 }], { fill: 'forwards' })];
  }

  private play(): void {
    this.clear();
    this.state = 'playing';

    const host = this.host;
    const name = this.revealEffect();
    const options: KeyframeAnimationOptions = {
      duration: this.duration(),
      delay: clampNumber(this.revealDelay(), 0, 0, 10000),
      easing: 'ease-out',
      // Mantém o quadro inicial durante o atraso.
      fill: 'backwards',
    };
    // Lida sem a espera ativa: é a opacidade definida pela aplicação.
    const opacity = host.ownerDocument.defaultView!.getComputedStyle(host).opacity || '1';
    this.animations = [host.animate([{ opacity: 0 }, { opacity }], options)];

    const direction = offsets(name);
    const distance = clampNumber(this.revealDistance(), 24, 0, 100);
    let from: Keyframe | null = null;
    let to: Keyframe | null = null;
    if (name === 'blur') {
      from = { filter: `blur(${clampNumber(this.revealBlur(), 8, 0, 20)}px)` };
      to = { filter: 'blur(0px)' };
    } else if (direction) {
      const [x, y] = direction;
      from = { transform: `translate(${x * distance}px, ${y * distance}px)` };
      to = { transform: 'translate(0px, 0px)' };
      if (x) this.unclip = clipParent(host);
    }
    if (from && to) {
      this.animations.push(host.animate([from, to], { ...options, composite: 'add' }));
    }

    const running = this.animations;
    Promise.all(running.map((animation) => animation.finished)).then(
      () => {
        if (this.animations !== running) return;
        this.show();
        // Saiu da tela durante o efeito: não haverá outra notificação para rearmar.
        if (!this.intersecting && this.revealRepeat()) this.hold();
      },
      // Rejeição significa cancelamento, já tratado por quem cancelou.
      () => {},
    );
  }

  /** Vai ao estado final. Sem repetição, encerra a observação. */
  private show(): void {
    this.clear();
    this.state = 'shown';
    if (!this.revealRepeat()) this.disconnect();
  }

  private clear(): void {
    const animations = this.animations;
    this.animations = [];
    animations.forEach((animation) => animation.cancel());
    this.unclip?.();
    this.unclip = null;
  }

  private disconnect(): void {
    this.stopInView?.();
    this.stopInView = null;
  }

  private duration(): number {
    return clampNumber(this.revealDuration(), DEFAULT_DURATION, 0, 3000);
  }
}

interface Clip {
  count: number;
  original: string;
}

// Criado sob demanda: código no topo do módulo atrapalharia o tree-shaking.
let clips: WeakMap<HTMLElement, Clip> | undefined;

/**
 * Impede que o bloco deslocado crie rolagem horizontal. `clip` não cria área de rolagem.
 * Irmãos revelados ao mesmo tempo compartilham o ajuste.
 *
 * @returns Função que desfaz o ajuste, ou `null` quando o pai já trata o excesso.
 */
function clipParent(host: HTMLElement): (() => void) | null {
  const parent = host.parentElement;
  if (!parent) return null;

  clips ??= new WeakMap();
  let clip = clips.get(parent);
  if (!clip) {
    // Pai com rolagem ou corte próprio não muda.
    const overflow = parent.ownerDocument.defaultView!.getComputedStyle(parent).overflowX;
    if (overflow && overflow !== 'visible') return null;
    clip = { count: 0, original: parent.style.overflowX };
    clips.set(parent, clip);
    parent.style.overflowX = 'clip';
  }
  clip.count++;

  return () => {
    if (--clip.count) return;
    parent.style.overflowX = clip.original;
    clips!.delete(parent);
  };
}
