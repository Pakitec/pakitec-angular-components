import { isPlatformBrowser } from '@angular/common';
import { ElementRef, PLATFORM_ID, inject } from '@angular/core';

/** Onde o host foi criado. */
export type PakiRenderOrigin = 'server' | 'hydrated' | 'client';

const SSR_ATTRIBUTE = 'data-paki-ssr';

/**
 * Distingue o item hidratado do item criado no navegador. O Angular não informa isso
 * por componente, então o servidor marca o host com `data-paki-ssr`.
 * Use no contexto de injeção do componente ou diretiva.
 *
 * Regra de negócio: item de entrada `hydrated` já visível permanece no estado final.
 *
 * @returns `server` durante o SSR, `hydrated` para host vindo do servidor e `client`
 * para host criado no navegador. Efeito colateral: no servidor, grava o atributo.
 */
export function injectRenderOrigin(): PakiRenderOrigin {
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  if (!isPlatformBrowser(inject(PLATFORM_ID))) {
    host.setAttribute(SSR_ATTRIBUTE, '');
    return 'server';
  }
  return host.hasAttribute(SSR_ATTRIBUTE) ? 'hydrated' : 'client';
}
