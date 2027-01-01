import { Signal } from '@angular/core';

import { injectMediaQuery } from './media-query';

/**
 * Informa se o ponteiro principal tem hover e precisão, como um mouse.
 * Use no contexto de injeção.
 *
 * @returns Signal `false` no servidor, em toque e em navegador sem `matchMedia`.
 */
export function injectFinePointer(): Signal<boolean> {
  return injectMediaQuery('(hover: hover) and (pointer: fine)', false);
}

/**
 * Confere o ponteiro de cada evento. Aparelhos híbridos têm mouse e toque,
 * então a media query sozinha não basta.
 *
 * @param event Evento de ponteiro.
 * @returns `true` para mouse e caneta; `false` para toque.
 */
export function isHoverPointer(event: PointerEvent): boolean {
  return event.pointerType === 'mouse' || event.pointerType === 'pen';
}
