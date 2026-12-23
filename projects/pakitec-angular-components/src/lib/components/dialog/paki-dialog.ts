import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { PakiButton, PakiButtonVariant } from '../button/paki-button';

/** Largura máxima do diálogo: `sm` 420 px, `md` 560 px, `lg` 800 px. */
export type PakiDialogSize = 'sm' | 'md' | 'lg';

/** Modal acessível baseado no elemento nativo `<dialog>`: foco preso, Esc fecha e o fundo fica inerte. */
@Component({
  selector: 'paki-dialog',
  imports: [PakiButton],
  templateUrl: './paki-dialog.html',
  styleUrl: './paki-dialog.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PakiDialog {
  /** Controla a abertura. Esc e o botão de fechar atualizam o valor. */
  readonly open = model(false);
  /** Título exibido no cabeçalho e usado como nome acessível. */
  readonly heading = input.required<string>();
  /** Rótulo do botão de fechar. */
  readonly closeLabel = input('Fechar');
  /** Impede o fechamento ao clicar fora do diálogo. */
  readonly persistent = input(false);
  /** Largura máxima. O padrão `md` mantém 560 px. */
  readonly size = input<PakiDialogSize>('md');
  /**
   * Bloqueia a dispensa: oculta o fechar e o cancelar, ignora Esc e clique fora, e reabre se o
   * navegador fechar o diálogo. Só a aplicação (ou o botão de confirmar) fecha.
   */
  readonly blocking = input(false);
  /** Quando preenchido, o rodapé mostra os botões de confirmação com este rótulo. */
  readonly confirmLabel = input('');
  /** Rótulo do botão que desiste da confirmação. Não aparece com `blocking`. */
  readonly cancelLabel = input('Cancelar');
  /** Aparência do botão de confirmar; use `danger` para ação destrutiva. */
  readonly confirmVariant = input<PakiButtonVariant>('primary');
  /** Emite ao confirmar, antes de o diálogo fechar. `closed` sem `confirmed` indica desistência. */
  readonly confirmed = output<void>();
  /** Emite quando o diálogo fecha, por qualquer motivo. */
  readonly closed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  private readonly document = inject(DOCUMENT);

  constructor() {
    // O Chrome ignora o preventDefault de "cancel" no segundo Esc; por isso a tecla também é barrada.
    // Esc dentro de outro diálogo aberto por cima continua valendo para ele.
    effect((onCleanup) => {
      if (!this.blocking() || !this.open()) return;
      const element = this.dialog().nativeElement;
      const blockEscape = (event: KeyboardEvent) => {
        const target = event.target as Node;
        if (event.key === 'Escape' && (target === this.document.body || element.contains(target))) {
          event.preventDefault();
        }
      };
      this.document.addEventListener('keydown', blockEscape, true);
      onCleanup(() => this.document.removeEventListener('keydown', blockEscape, true));
    });

    effect(() => {
      const element = this.dialog().nativeElement;
      if (this.open() && !element.open) element.showModal();
      if (!this.open() && element.open) element.close();
    });
  }

  protected close(): void {
    this.open.set(false);
  }

  protected confirm(): void {
    this.confirmed.emit();
    this.open.set(false);
  }

  protected onNativeClose(): void {
    const element = this.dialog().nativeElement;
    if (this.blocking() && this.open()) {
      if (!element.open && element.isConnected) element.showModal();
      return;
    }
    if (this.open()) this.open.set(false);
    this.closed.emit();
  }

  protected onCancel(event: Event): void {
    if (this.persistent() || this.blocking()) event.preventDefault();
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (!this.persistent() && !this.blocking() && event.target === this.dialog().nativeElement) this.close();
  }
}
