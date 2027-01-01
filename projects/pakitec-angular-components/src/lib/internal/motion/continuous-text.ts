import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  Signal,
  afterNextRender,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';

import { observeActivity } from './continuous-activity';
import { observeThemeChange, resolveThemeColor } from './theme-color';

/** `static`: sem animação. `paused` e `running`: animação criada, parada ou em movimento. */
export type PakiMotionState = 'static' | 'paused' | 'running';

/**
 * Estado de uma animação contínua do host. Use no contexto de injeção.
 *
 * @param enabled Signal que permite animar: preferência, entrada do item e suporte. Só é
 * lido no navegador. Prefira um `computed`, para não recriar o observer sem necessidade.
 * @returns `static` no servidor, com `enabled` falso ou sem `IntersectionObserver`.
 * `running` só com o host na tela e a aba visível. O observer é removido na destruição.
 */
export function injectContinuousMotion(enabled: Signal<boolean>): Signal<PakiMotionState> {
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const state = signal<PakiMotionState>('static');
  const ready = signal(false);
  afterNextRender(() => ready.set(true));

  effect((onCleanup) => {
    if (!ready() || !enabled()) return;
    const stop = untracked(() =>
      observeActivity(host, (active) => state.set(active ? 'running' : 'paused')),
    );
    if (!stop) return;
    state.set('paused');
    onCleanup(() => {
      stop();
      state.set('static');
    });
  });

  return state.asReadonly();
}

/**
 * Cria um validador de cores que acompanha o tema. Use no contexto de injeção e chame o
 * validador só no navegador, depois da renderização (`afterRenderEffect`).
 *
 * @returns Função que recebe uma cor CSS e retorna a própria cor, ou `null` quando ela é
 * inválida. A cor mantém o `var()`, para o CSS seguir o tema. Quem chama a função dentro
 * de um contexto reativo é reavaliado na troca de tema.
 */
export function injectColorValidator(): (value: unknown) => string | null {
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const theme = signal(0);
  const document = inject(DOCUMENT);
  if (isPlatformBrowser(inject(PLATFORM_ID))) {
    const stop = observeThemeChange(document, () => theme.update((version) => version + 1));
    inject(DestroyRef).onDestroy(stop);
  }

  return (value) => {
    // Uma variável pode existir só em um tema; a troca refaz a validação.
    theme();
    if (typeof value !== 'string') return null;
    return resolveThemeColor(value, host, '') ? value.trim() : null;
  };
}

/**
 * Informa se o navegador recorta um fundo no formato do texto. Chame só no navegador.
 *
 * @param element Elemento do documento consultado.
 * @returns `false` sem `CSS.supports` ou sem `background-clip: text`.
 */
export function supportsTextClip(element: Element): boolean {
  const css = element.ownerDocument.defaultView?.CSS;
  return !!(
    css?.supports?.('background-clip', 'text') || css?.supports?.('-webkit-background-clip', 'text')
  );
}
