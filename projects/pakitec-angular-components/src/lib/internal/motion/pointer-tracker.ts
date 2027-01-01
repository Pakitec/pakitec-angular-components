import { DOCUMENT } from '@angular/common';
import { Injectable, NgZone, inject } from '@angular/core';

/** Recebe o evento de ponteiro, ou `null` quando o ponteiro sai da janela. */
export type PakiPointerListener = (event: PointerEvent | null) => void;

/**
 * Um único `pointermove` por documento, compartilhado por todos os assinantes.
 * Os ouvintes rodam fora da zona do Angular e devem escrever direto no DOM.
 * Use só no navegador.
 */
@Injectable({ providedIn: 'root' })
export class PakiPointerTracker {
  private readonly document = inject(DOCUMENT);
  private readonly zone = inject(NgZone);
  private readonly listeners = new Set<PakiPointerListener>();

  private readonly onMove = (event: Event) => this.notify(event as PointerEvent);
  private readonly onOut = (event: Event) => {
    // Sem destino, o ponteiro saiu da janela e não haverá mais movimentos.
    if (!(event as PointerEvent).relatedTarget) this.notify(null);
  };

  /**
   * Assina os movimentos do ponteiro. O primeiro assinante registra o ouvinte.
   *
   * @param listener Chamado a cada movimento.
   * @returns Função que cancela a assinatura. A última remove o ouvinte do documento.
   */
  subscribe(listener: PakiPointerListener): () => void {
    if (!this.listeners.size) {
      this.zone.runOutsideAngular(() => {
        this.document.addEventListener('pointermove', this.onMove, { passive: true });
        this.document.addEventListener('pointerout', this.onOut, { passive: true });
      });
    }
    this.listeners.add(listener);

    return () => {
      if (!this.listeners.delete(listener) || this.listeners.size) return;
      this.document.removeEventListener('pointermove', this.onMove);
      this.document.removeEventListener('pointerout', this.onOut);
    };
  }

  private notify(event: PointerEvent | null): void {
    this.listeners.forEach((listener) => listener(event));
  }
}
