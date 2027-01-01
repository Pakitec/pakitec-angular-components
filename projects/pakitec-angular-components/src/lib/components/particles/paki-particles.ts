import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  afterRenderEffect,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

import { injectContinuousMotion } from '../../internal/motion/continuous-text';
import { injectFrameLoop } from '../../internal/motion/frame-loop';
import { injectHoverSurface } from '../../internal/motion/hover-surface';
import { clampNumber } from '../../internal/motion/input-limits';
import { injectReducedMotion } from '../../internal/motion/reduced-motion';
import { observeThemeChange, resolveThemeColor } from '../../internal/motion/theme-color';

const DEFAULT_COLOR = 'var(--color-accent, #4f46e5)';
/** Abaixo desta largura, em px, vale o limite menor de partículas. */
const NARROW_WIDTH = 600;
const NARROW_MAX_COUNT = 80;
/** Acima de 2, o custo de desenho cresce sem ganho visível. */
const MAX_PIXEL_RATIO = 2;
/** Raio de fuga do cursor, em px. */
const REPEL_RADIUS = 100;
/** Tempo aproximado, em ms, para a partícula sair do raio de fuga. */
const REPEL_EASING = 200;
/** Evita saltos quando o navegador atrasa um quadro, em ms. */
const MAX_DELTA = 100;

interface Particle {
  /** Posição relativa à área (0 a 1), para o redimensionamento não distorcer o conjunto. */
  u: number;
  v: number;
  /** Direção unitária. */
  dx: number;
  dy: number;
  /** Fração do diâmetro máximo. */
  scale: number;
}

/**
 * Fundo decorativo de partículas flutuantes, atrás do conteúdo projetado.
 *
 * O tamanho segue o conteúdo ou o tamanho definido pela aplicação. Desenha em um `canvas`
 * que não captura cliques e que o leitor de tela ignora. Só processa quadros na tela e com a
 * aba visível. Com movimento reduzido, animação desativada ou `speed` igual a 0, as partículas
 * ficam paradas. Sem suporte a `canvas`, mostra só o conteúdo. O contraste é garantido só para
 * `--color-text-primary` com os padrões.
 *
 * @example
 * <paki-particles [interactive]="true"><h2>Plano profissional</h2></paki-particles>
 */
@Component({
  selector: 'paki-particles',
  template: `<canvas #canvas class="paki-particles__canvas" aria-hidden="true"></canvas>
    <ng-content />`,
  styleUrl: './paki-particles.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PakiParticles {
  /** Quantidade de partículas. De 0 a 200; até 80 se a largura for menor que 600 px. */
  readonly count = input(60);
  /** Cor das partículas. Inválida usa o padrão: a cor de destaque do tema. */
  readonly color = input(DEFAULT_COLOR);
  /** Diâmetro máximo de cada partícula, em px. De 1 a 6. */
  readonly size = input(3);
  /** Velocidade, em px por segundo. De 0 a 60. */
  readonly speed = input(20);
  /** Opacidade da decoração, inclusive onde as partículas se sobrepõem. De 0 a 1. */
  readonly opacity = input(0.5);
  /** As partículas fogem do mouse ou da caneta em um raio de 100 px. */
  readonly interactive = input(false);
  /** Desativa a animação e mantém as partículas paradas. */
  readonly animationDisabled = input(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly width = signal(0);
  private readonly height = signal(0);
  private readonly theme = signal(0);
  /** `null` até a área ter tamanho, ou sem suporte a desenho. */
  private readonly context = signal<CanvasRenderingContext2D | null>(null);

  private readonly amount = computed(() => Math.floor(clampNumber(this.count(), 60, 0, 200)));
  private readonly diameter = computed(() => clampNumber(this.size(), 3, 1, 6));
  private readonly velocity = computed(() => clampNumber(this.speed(), 20, 0, 60));
  private readonly alpha = computed(() => clampNumber(this.opacity(), 0.5, 0, 1));
  private readonly visibleAmount = computed(() =>
    this.width() < NARROW_WIDTH ? Math.min(this.amount(), NARROW_MAX_COUNT) : this.amount(),
  );

  private readonly particles: Particle[] = [];
  private cursor: { x: number; y: number } | null = null;
  private fill = '';

  constructor() {
    const reducedMotion = injectReducedMotion();
    const motion = injectContinuousMotion(
      computed(
        () =>
          !reducedMotion() &&
          !this.animationDisabled() &&
          this.velocity() > 0 &&
          this.amount() > 0 &&
          this.width() > 0 &&
          this.height() > 0 &&
          this.context() !== null,
      ),
    );
    const loop = injectFrameLoop((_, delta) => {
      this.advance(Math.min(delta, MAX_DELTA));
      this.draw();
    });
    effect(() => (motion() === 'running' ? loop.start() : loop.stop()));

    injectHoverSurface({
      disabled: computed(
        () => !this.interactive() || this.animationDisabled() || this.velocity() === 0,
      ),
      move: (position) => (this.cursor = position),
      leave: () => (this.cursor = null),
    });

    const destroyRef = inject(DestroyRef);
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      destroyRef.onDestroy(
        observeThemeChange(this.host.ownerDocument, () => this.theme.update((value) => value + 1)),
      );
    }

    afterNextRender(() => this.observeSize(destroyRef));

    // Redesenha sem quadro agendado: mantém a versão estática atualizada.
    afterRenderEffect(() => {
      const hasArea = this.width() > 0 && this.height() > 0;
      if (hasArea && this.amount() > 0 && !this.context()) {
        this.context.set(this.canvas().nativeElement.getContext('2d'));
      }
      this.theme();
      this.fill = resolveThemeColor(this.color(), this.host, DEFAULT_COLOR);
      this.draw();
    });
  }

  private observeSize(destroyRef: DestroyRef): void {
    const canvas = this.canvas().nativeElement;
    const resize = (width: number, height: number) => {
      this.width.set(width);
      this.height.set(height);
    };
    const Observer = canvas.ownerDocument.defaultView?.ResizeObserver;
    if (!Observer) {
      resize(canvas.clientWidth, canvas.clientHeight);
      return;
    }
    const observer = new Observer((entries) => {
      const rect = entries.at(-1)?.contentRect;
      if (rect) resize(rect.width, rect.height);
    });
    observer.observe(canvas);
    destroyRef.onDestroy(() => observer.disconnect());
  }

  private advance(delta: number): void {
    const width = this.width();
    const height = this.height();
    const distance = (this.velocity() * delta) / 1000;
    const push = Math.min(1, delta / REPEL_EASING);

    for (const particle of this.particles) {
      let x = particle.u * width + particle.dx * distance;
      let y = particle.v * height + particle.dy * distance;
      if (this.cursor) {
        const awayX = x - this.cursor.x;
        const awayY = y - this.cursor.y;
        const gap = Math.hypot(awayX, awayY);
        if (gap > 0 && gap < REPEL_RADIUS) {
          const step = ((REPEL_RADIUS - gap) * push) / gap;
          x += awayX * step;
          y += awayY * step;
        }
      }
      // Rebate nas bordas: a partícula não some de um lado para surgir no outro.
      if (x < 0 || x > width) particle.dx = x < 0 ? Math.abs(particle.dx) : -Math.abs(particle.dx);
      if (y < 0 || y > height) particle.dy = y < 0 ? Math.abs(particle.dy) : -Math.abs(particle.dy);
      particle.u = Math.min(1, Math.max(0, x / width));
      particle.v = Math.min(1, Math.max(0, y / height));
    }
  }

  private draw(): void {
    const context = this.context();
    const width = this.width();
    const height = this.height();
    if (!context || !width || !height) return;

    const canvas = this.canvas().nativeElement;
    const ratio = Math.min(
      canvas.ownerDocument.defaultView?.devicePixelRatio || 1,
      MAX_PIXEL_RATIO,
    );
    const pixelWidth = Math.round(width * ratio);
    const pixelHeight = Math.round(height * ratio);
    // Atribuir o tamanho limpa o canvas, então só ocorre quando ele muda.
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);

    this.populate(this.visibleAmount());
    if (!this.particles.length) return;

    const maxRadius = this.diameter() / 2;
    context.beginPath();
    for (const particle of this.particles) {
      const x = particle.u * width;
      const y = particle.v * height;
      const radius = maxRadius * particle.scale;
      // Sem o `moveTo`, o caminho ligaria um círculo ao outro.
      context.moveTo(x + radius, y);
      context.arc(x, y, radius, 0, Math.PI * 2);
    }
    context.fillStyle = this.fill;
    context.globalAlpha = this.alpha();
    // Um único preenchimento: sobreposições não acumulam opacidade.
    context.fill();
  }

  private populate(amount: number): void {
    while (this.particles.length < amount) {
      const angle = Math.random() * Math.PI * 2;
      this.particles.push({
        u: Math.random(),
        v: Math.random(),
        dx: Math.cos(angle),
        dy: Math.sin(angle),
        scale: 0.5 + Math.random() / 2,
      });
    }
    this.particles.length = amount;
  }
}
