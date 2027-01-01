import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { DestroyRef, PLATFORM_ID, Signal, inject, signal } from '@angular/core';

/**
 * Acompanha uma media query enquanto o componente existe. Use no contexto de injeção.
 *
 * @param query Media query CSS.
 * @param fallback Valor no servidor e em navegador sem `matchMedia`.
 * @returns Signal com o resultado atual. O ouvinte é removido na destruição.
 */
export function injectMediaQuery(query: string, fallback: boolean): Signal<boolean> {
  const document = inject(DOCUMENT);
  const destroyRef = inject(DestroyRef);
  const browser = isPlatformBrowser(inject(PLATFORM_ID));
  const media = browser ? document.defaultView?.matchMedia?.(query) : undefined;
  const matches = signal(media ? media.matches : fallback);

  if (media) {
    const onChange = (event: MediaQueryListEvent) => matches.set(event.matches);
    media.addEventListener('change', onChange);
    destroyRef.onDestroy(() => media.removeEventListener('change', onChange));
  }

  return matches.asReadonly();
}
