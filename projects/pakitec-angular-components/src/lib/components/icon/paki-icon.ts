import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { PAKI_ICONS, PakiIconName } from './paki-icons';

export * from './paki-icons';

/**
 * Ícone SVG (Scalable Vector Graphics) de traço, na cor do texto ao redor.
 * Sem `label`, o ícone é decorativo e fica fora da árvore de acessibilidade.
 */
@Component({
  selector: 'paki-icon',
  template: `<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true" [innerHTML]="drawing()"></svg>`,
  styleUrl: './paki-icon.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.role]': 'label() ? "img" : null',
    '[attr.aria-label]': 'label() || null',
    '[attr.aria-hidden]': 'label() ? null : "true"',
  },
})
export class PakiIcon {
  private readonly sanitizer = inject(DomSanitizer);

  readonly name = input.required<PakiIconName>();
  /** Nome acessível. Preencha somente quando o ícone for a única informação. */
  readonly label = input('');

  // O sanitizador do Angular remove elementos SVG. O conteúdo vem só do catálogo fixo,
  // e um nome fora dele não desenha nada.
  protected readonly drawing = computed(() => {
    const name = this.name();
    return this.sanitizer.bypassSecurityTrustHtml(
      Object.hasOwn(PAKI_ICONS, name) ? PAKI_ICONS[name] : '',
    );
  });
}
