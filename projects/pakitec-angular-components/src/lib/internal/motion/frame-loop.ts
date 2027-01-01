import { DOCUMENT } from '@angular/common';
import { DestroyRef, NgZone, inject } from '@angular/core';

/** Laço de quadros com pausa e retomada. */
export interface PakiFrameLoop {
  /** Indica se há um quadro agendado. */
  readonly running: boolean;
  /** Inicia ou retoma. Retorna `false` sem `requestAnimationFrame` ou após a destruição. */
  start(): boolean;
  /** Pausa e cancela o quadro agendado. Preserva o tempo decorrido. */
  stop(): void;
  /** Zera o tempo decorrido. */
  reset(): void;
}

/**
 * Cria um laço de `requestAnimationFrame` fora da zona do Angular. Use no contexto
 * de injeção; a destruição do componente cancela o quadro agendado.
 *
 * O tempo parado não conta: o primeiro quadro após a retomada tem `delta` zero.
 *
 * @param onFrame Recebe o tempo decorrido e o intervalo desde o quadro anterior, em ms.
 * Escreva direto no DOM; a função roda fora da detecção de mudanças.
 * @returns Laço parado. Chame {@link PakiFrameLoop.start} no navegador.
 */
export function injectFrameLoop(onFrame: (elapsed: number, delta: number) => void): PakiFrameLoop {
  const document = inject(DOCUMENT);
  const zone = inject(NgZone);
  let handle: number | null = null;
  let last: number | null = null;
  let elapsed = 0;
  let destroyed = false;

  const tick = (timestamp: number) => {
    const delta = last === null ? 0 : timestamp - last;
    last = timestamp;
    elapsed += delta;
    // Agenda antes do callback, para que um `stop()` dentro dele cancele o próximo quadro.
    handle = document.defaultView!.requestAnimationFrame(tick);
    onFrame(elapsed, delta);
  };

  const loop: PakiFrameLoop = {
    get running() {
      return handle !== null;
    },
    start() {
      const view = document.defaultView;
      if (destroyed || !view?.requestAnimationFrame) return false;
      if (handle === null) {
        zone.runOutsideAngular(() => (handle = view.requestAnimationFrame(tick)));
      }
      return true;
    },
    stop() {
      if (handle !== null) document.defaultView?.cancelAnimationFrame(handle);
      handle = null;
      last = null;
    },
    reset() {
      elapsed = 0;
      last = null;
    },
  };

  inject(DestroyRef).onDestroy(() => {
    destroyed = true;
    loop.stop();
  });

  return loop;
}
