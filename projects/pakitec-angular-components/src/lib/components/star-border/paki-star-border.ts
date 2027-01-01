import { isPlatformBrowser } from '@angular/common';
import {
  ComponentRef,
  DestroyRef,
  Directive,
  ElementRef,
  EnvironmentInjector,
  PLATFORM_ID,
  afterNextRender,
  afterRenderEffect,
  computed,
  createComponent,
  inject,
  input,
  signal,
} from '@angular/core';

import { injectColorValidator, injectContinuousMotion } from '../../internal/motion/continuous-text';
import { clampNumber } from '../../internal/motion/input-limits';
import { injectReducedMotion } from '../../internal/motion/reduced-motion';
import { PakiStarBorderStyles } from './paki-star-border-styles';

const DISABLED = ':disabled, [disabled], [aria-disabled="true"]';
// Elementos que não exibem filhos: um `span` dentro deles não apareceria.
const CHILDLESS =
  'area, audio, br, canvas, embed, hr, iframe, img, input, meter, object, progress, ' +
  'select, source, textarea, track, video, wbr';

/**
 * Faz um ponto de luz percorrer o contorno de um elemento, como um botão ou um card.
 *
 * No navegador, a diretiva anexa um `span` decorativo ao elemento. A borda segue o raio e o
 * tamanho do elemento, sem mudar o layout, o conteúdo, o foco ou o clique. Um elemento com
 * `position: static` recebe `position: relative`. Elemento sem filhos, como `input` e `img`,
 * fica original.
 *
 * A luz anima só com o elemento na tela e a aba visível. A borda fica parada e discreta com
 * movimento reduzido, `starBorderDisabled`, elemento desabilitado ou sem `@property`.
 *
 * @example
 * <button type="button" pakiStarBorder [starBorderDuration]="4000">Assinar</button>
 */
@Directive({ selector: '[pakiStarBorder]' })
export class PakiStarBorder {
  /** Cor da luz, como valor CSS. Valor inválido usa a cor de destaque do tema. */
  readonly starBorderColor = input('var(--color-accent, #4f46e5)');
  /** Duração de uma volta, em ms. De 2000 a 30000. */
  readonly starBorderDuration = input(6000);
  /** Atraso antes da primeira volta, em ms. De 0 a 10000. */
  readonly starBorderDelay = input(0);
  /** Espessura da borda, em px. De 1 a 6. */
  readonly starBorderThickness = input(2);
  /** Desativa a animação e mantém a borda parada. */
  readonly starBorderDisabled = input(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(EnvironmentInjector);
  private readonly reducedMotion = injectReducedMotion();
  private readonly validColor = injectColorValidator();
  private readonly layer = signal<HTMLElement | null>(null);
  private readonly hostDisabled = signal(false);
  private readonly motion = injectContinuousMotion(
    computed(
      () =>
        !!this.layer() &&
        !this.reducedMotion() &&
        !this.starBorderDisabled() &&
        !this.hostDisabled() &&
        // Sem `@property`, o navegador não interpola o ângulo do gradiente.
        typeof this.host.ownerDocument.defaultView?.CSSPropertyRule === 'function',
    ),
  );

  constructor() {
    const destroyRef = inject(DestroyRef);
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;

    afterNextRender(() => this.attach(destroyRef));
    afterRenderEffect(() => {
      const layer = this.layer();
      if (!layer) return;

      const motion = this.motion();
      layer.classList.toggle('paki-star-border--animated', motion !== 'static');
      layer.classList.toggle('paki-star-border--running', motion === 'running');

      const color: unknown = this.starBorderColor();
      this.setVariable(layer, 'color', this.validColor(color));
      this.setVariable(
        layer,
        'duration',
        `${clampNumber(this.starBorderDuration(), 6000, 2000, 30000)}ms`,
      );
      this.setVariable(layer, 'delay', `${clampNumber(this.starBorderDelay(), 0, 0, 10000)}ms`);
      this.setVariable(
        layer,
        'thickness',
        `${clampNumber(this.starBorderThickness(), 2, 1, 6)}px`,
      );
    });
  }

  private setVariable(layer: HTMLElement, name: string, value: string | null): void {
    const property = `--paki-star-border-${name}`;
    if (value === null) layer.style.removeProperty(property);
    else layer.style.setProperty(property, value);
  }

  private attach(destroyRef: DestroyRef): void {
    const host = this.host;
    const document = host.ownerDocument;
    const view = document.defaultView;
    if (!view || host.namespaceURI !== 'http://www.w3.org/1999/xhtml' || host.matches(CHILDLESS)) {
      return;
    }

    const layer = document.createElement('span');
    layer.className = 'paki-star-border';
    layer.setAttribute('aria-hidden', 'true');
    const styles: ComponentRef<PakiStarBorderStyles> = createComponent(PakiStarBorderStyles, {
      environmentInjector: this.injector,
      hostElement: layer,
    });

    const computedStyle = view.getComputedStyle(host);
    const position = host.style.position;
    const positioned = !!computedStyle.position && computedStyle.position !== 'static';
    if (!positioned) host.style.position = 'relative';

    // Cobre a borda do elemento. Com `overflow` diferente de `visible`, o excesso seria cortado.
    if (!computedStyle.overflow || computedStyle.overflow === 'visible') {
      const inset = [
        computedStyle.borderTopWidth,
        computedStyle.borderRightWidth,
        computedStyle.borderBottomWidth,
        computedStyle.borderLeftWidth,
      ]
        .map((width) => `${-(parseFloat(width) || 0)}px`)
        .join(' ');
      this.setVariable(layer, 'inset', inset);
    }
    host.appendChild(layer);

    const sync = () =>
      this.hostDisabled.set(host.matches(DISABLED) || !!host.closest('[inert]'));
    sync();
    const mutations = view.MutationObserver ? new view.MutationObserver(sync) : null;
    mutations?.observe(host, { attributeFilter: ['disabled', 'aria-disabled', 'inert'] });

    destroyRef.onDestroy(() => {
      mutations?.disconnect();
      styles.destroy();
      layer.remove();
      if (!positioned) host.style.position = position;
    });
    this.layer.set(layer);
  }
}
