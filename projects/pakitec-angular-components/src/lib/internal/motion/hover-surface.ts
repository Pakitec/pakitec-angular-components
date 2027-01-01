import { isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  ElementRef,
  NgZone,
  PLATFORM_ID,
  Signal,
  effect,
  inject,
  untracked,
} from '@angular/core';

import { injectFinePointer, isHoverPointer } from './fine-pointer';
import { injectReducedMotion } from './reduced-motion';

/** Marca o host com o efeito disponível. O CSS só faz transição com esta classe. */
const READY_CLASS = 'paki-hover--ready';
/** Marca o host com o cursor sobre ele. */
const ACTIVE_CLASS = 'paki-hover--active';

/** Posição do cursor dentro do host, em px, e o tamanho do host. */
export interface PakiHoverPosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PakiHoverSurface {
  /** Desativa o efeito. */
  disabled: Signal<boolean>;
  /** Chamada a cada movimento, fora da zona do Angular. Escreva direto no DOM. */
  move(position: PakiHoverPosition): void;
  /** Chamada quando o cursor sai ou o efeito é desligado. */
  leave?(): void;
}

/**
 * Acompanha o cursor sobre o host. Use no contexto de injeção.
 *
 * Só responde a mouse e caneta, com movimento permitido e efeito ativo. Não faz nada no
 * servidor. Efeito colateral: grava as classes `paki-hover--ready` e `paki-hover--active`
 * no host. Os ouvintes são removidos quando o efeito é desligado ou o host é destruído.
 *
 * @param surface Entrada de desativação e funções que desenham o efeito.
 */
export function injectHoverSurface(surface: PakiHoverSurface): void {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return;

  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const zone = inject(NgZone);
  const reducedMotion = injectReducedMotion();
  const finePointer = injectFinePointer();
  let stop: (() => void) | null = null;

  const release = () => {
    host.classList.remove(ACTIVE_CLASS);
    surface.leave?.();
  };

  const onPointer = (event: Event) => {
    const pointer = event as PointerEvent;
    if (!isHoverPointer(pointer)) {
      release();
      return;
    }
    // O host não se transforma, então a medida é estável durante o efeito.
    const rect = host.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    host.classList.add(ACTIVE_CLASS);
    surface.move({
      x: pointer.clientX - rect.left,
      y: pointer.clientY - rect.top,
      width: rect.width,
      height: rect.height,
    });
  };

  const listeners: [string, (event: Event) => void][] = [
    ['pointermove', onPointer],
    // Em aparelho híbrido, o toque encerra o efeito iniciado pelo mouse.
    ['pointerdown', onPointer],
    ['pointerleave', release],
    ['pointercancel', release],
  ];

  const enable = () => {
    if (stop) return;
    zone.runOutsideAngular(() =>
      listeners.forEach(([type, listener]) =>
        host.addEventListener(type, listener, { passive: true }),
      ),
    );
    host.classList.add(READY_CLASS);
    stop = () => listeners.forEach(([type, listener]) => host.removeEventListener(type, listener));
  };

  const disable = () => {
    if (!stop) return;
    stop();
    stop = null;
    // Sem a classe de transição, o host vai ao estado final de imediato.
    host.classList.remove(READY_CLASS);
    release();
  };

  effect(() => {
    const active = !reducedMotion() && finePointer() && !surface.disabled();
    untracked(() => (active ? enable() : disable()));
  });
  inject(DestroyRef).onDestroy(disable);
}
