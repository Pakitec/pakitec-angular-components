import { Signal } from '@angular/core';

import { injectMediaQuery } from './media-query';

/**
 * Informa se o usuário pediu movimento reduzido. Use no contexto de injeção.
 *
 * Sem leitura da preferência (servidor ou navegador sem `matchMedia`), vale reduzido.
 * O template não pode mudar de estrutura com este valor, pois ele difere entre
 * servidor e cliente e quebraria a hidratação.
 *
 * @returns Signal `true` com movimento reduzido. Acompanha a troca durante o uso.
 */
export function injectReducedMotion(): Signal<boolean> {
  return injectMediaQuery('(prefers-reduced-motion: reduce)', true);
}
