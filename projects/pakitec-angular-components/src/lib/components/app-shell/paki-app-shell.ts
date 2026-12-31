import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { PakiIcon, PakiIconName } from '../icon/paki-icon';
import { PakiIconButton } from '../icon-button/paki-icon-button';

/** Link do menu lateral. */
export interface PakiAppShellLink {
  label: string;
  route: string;
  icon?: PakiIconName;
  /** Outras rotas que também marcam este link como atual. */
  activeRoutes?: readonly string[];
}

/** Item do menu: link, título de grupo ou separador. */
export type PakiAppShellItem = PakiAppShellLink | { group: string } | { divider: true };

// Mesmo limite do CSS: a partir dele o menu fica fixo.
const WIDE_SCREEN = '(min-width: 1024px)';

/**
 * Estrutura da aplicação: menu lateral, cabeçalho com título e ações, e conteúdo.
 * Até 1023 px o menu vira gaveta sobre o conteúdo, que fica inerte; Esc, o véu,
 * o botão fechar ou a escolha de um link fecham a gaveta.
 *
 * Projeções: `[pakiShellActions]` (cabeçalho), `[pakiShellMenuFooter]` (rodapé do menu)
 * e o restante no `<main>`. Requer o router do Angular.
 */
@Component({
  selector: 'paki-app-shell',
  imports: [PakiIcon, PakiIconButton, RouterLink],
  templateUrl: './paki-app-shell.html',
  styleUrl: './paki-app-shell.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class PakiAppShell {
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly changes = inject(ChangeDetectorRef);

  readonly items = input.required<readonly PakiAppShellItem[]>();
  readonly brand = input('');
  /** Endereço da imagem decorativa da marca. */
  readonly brandImage = input('');
  readonly brandRoute = input('/');
  /** Título do cabeçalho, exibido como `<h1>`. */
  readonly heading = input('');
  readonly subheading = input('');
  readonly accountName = input('');
  readonly accountDetail = input('');
  /** Texto abaixo da conta, como a versão da aplicação. */
  readonly footnote = input('');
  readonly contentId = input('conteudo');
  readonly skipLabel = input('Ir para o conteúdo');
  readonly menuLabel = input('Menu principal');
  readonly openMenuLabel = input('Abrir menu');
  readonly closeMenuLabel = input('Fechar menu');
  readonly logoutLabel = input('Sair');

  /** Emitido pelo botão de saída. A aplicação confirma e encerra a sessão. */
  readonly logout = output<void>();

  private readonly open = signal(false);
  /** Indica se a gaveta está aberta. */
  readonly menuOpen = this.open.asReadonly();

  private readonly openButton = viewChild.required('openButton', { read: ElementRef });
  private readonly closeButton = viewChild.required('closeButton', { read: ElementRef });
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );
  protected readonly path = computed(() => this.url().split(/[?#]/)[0]);

  constructor() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.closeMenu());

    const media = this.document.defaultView?.matchMedia?.(WIDE_SCREEN);
    const onResize = (event: MediaQueryListEvent) => {
      if (event.matches) this.closeMenu();
    };
    media?.addEventListener('change', onResize);
    inject(DestroyRef).onDestroy(() => {
      media?.removeEventListener('change', onResize);
      this.lockScroll(false);
    });
  }

  openMenu(): void {
    this.setMenu(true);
  }

  /** Fecha a gaveta e devolve o foco ao botão de abrir. Sem efeito com a gaveta fechada. */
  closeMenu(): void {
    this.setMenu(false);
  }

  protected isCurrent(link: PakiAppShellLink): boolean {
    const path = this.path();
    return [link.route, ...(link.activeRoutes ?? [])].some(
      (route) => path === route || path.startsWith(`${route}/`),
    );
  }

  protected onEscape(): void {
    // Um <dialog> aberto trata o próprio Esc.
    if (!this.document.querySelector('dialog[open]')) this.closeMenu();
  }

  // Um `href="#id"` seria resolvido contra o <base href> e mudaria de rota.
  protected skipToContent(event: Event): void {
    event.preventDefault();
    this.content().nativeElement.focus();
  }

  protected onLogout(): void {
    this.closeMenu();
    this.logout.emit();
  }

  private setMenu(open: boolean): void {
    if (this.open() === open) return;
    this.open.set(open);
    this.lockScroll(open);
    // Renderiza já: o foco só entra em elemento visível e fora de área inerte.
    this.changes.detectChanges();
    (open ? this.closeButton() : this.openButton()).nativeElement.focus();
  }

  private lockScroll(locked: boolean): void {
    this.document.documentElement.style.overflow = locked ? 'hidden' : '';
  }
}
