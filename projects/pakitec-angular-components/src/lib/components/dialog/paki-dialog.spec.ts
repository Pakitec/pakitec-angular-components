import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PakiDialog } from './paki-dialog';

@Component({
  imports: [PakiDialog],
  template: `<paki-dialog heading="Resolver alerta" [(open)]="open" (closed)="closedCount = closedCount + 1">Conteúdo</paki-dialog>`,
})
class Host {
  readonly open = signal(false);
  closedCount = 0;
}

describe('PakiDialog', () => {
  // O jsdom não implementa showModal/close; este stub reproduz o comportamento do navegador.
  // O builder usa isolate: false, então outros specs do mesmo worker recebem este protótipo.
  const originals = (['showModal', 'close'] as const).map(
    (name) => [name, Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, name)] as const,
  );

  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) { this.setAttribute('open', ''); };
    HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    };
  });

  afterEach(() => {
    for (const [name, descriptor] of originals) {
      if (descriptor) {
        Object.defineProperty(HTMLDialogElement.prototype, name, descriptor);
      } else {
        Reflect.deleteProperty(HTMLDialogElement.prototype, name);
      }
    }
  });

  async function setup() {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const dialog: HTMLDialogElement = fixture.nativeElement.querySelector('dialog');
    return { fixture, dialog };
  }

  it('abre e fecha conforme o modelo', async () => {
    const { fixture, dialog } = await setup();
    expect(dialog.open).toBe(false);
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    expect(dialog.open).toBe(true);
    expect(dialog.getAttribute('aria-label')).toBe('Resolver alerta');
    fixture.componentInstance.open.set(false);
    fixture.detectChanges();
    expect(dialog.open).toBe(false);
  });

  it('atualiza o modelo e emite closed ao fechar pelo botão', async () => {
    const { fixture, dialog } = await setup();
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.paki-dialog__close').click();
    fixture.detectChanges();
    expect(fixture.componentInstance.open()).toBe(false);
    expect(dialog.open).toBe(false);
    expect(fixture.componentInstance.closedCount).toBe(1);
  });

  async function render(inputs: Record<string, unknown>) {
    await TestBed.configureTestingModule({ imports: [PakiDialog] }).compileComponents();
    const fixture = TestBed.createComponent(PakiDialog);
    for (const [name, value] of Object.entries({ heading: 'Aviso', open: true, ...inputs })) {
      fixture.componentRef.setInput(name, value);
    }
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const dialog = host.querySelector('dialog')!;
    const find = (selector: string) => host.querySelector<HTMLButtonElement>(selector);
    return { fixture, dialog, find };
  }

  it('aplica a classe do tamanho e mantém o padrão sem classe', async () => {
    const { fixture, dialog, find } = await render({});
    expect(dialog.className).toBe('paki-dialog');
    expect(find('.paki-dialog__confirm')).toBeNull();
    fixture.componentRef.setInput('size', 'sm');
    fixture.detectChanges();
    expect(dialog.classList).toContain('paki-dialog--sm');
    fixture.componentRef.setInput('size', 'lg');
    fixture.detectChanges();
    expect(dialog.classList).toContain('paki-dialog--lg');
  });

  it('confirma, emite confirmed e fecha', async () => {
    const { fixture, find } = await render({ confirmLabel: 'Excluir', confirmVariant: 'danger' });
    let confirmed = 0;
    fixture.componentInstance.confirmed.subscribe(() => confirmed++);
    const button = find('.paki-dialog__confirm')!;
    expect(button.classList).toContain('paki-button--danger');
    button.click();
    fixture.detectChanges();
    expect(confirmed).toBe(1);
    expect(fixture.componentInstance.open()).toBe(false);
  });

  it('cancela sem emitir confirmed', async () => {
    const { fixture, find } = await render({ confirmLabel: 'Sair' });
    let confirmed = 0;
    fixture.componentInstance.confirmed.subscribe(() => confirmed++);
    find('.paki-dialog__cancel')!.click();
    fixture.detectChanges();
    expect(confirmed).toBe(0);
    expect(fixture.componentInstance.open()).toBe(false);
  });

  it('bloqueante não dispensa por botão, Esc ou clique fora e reabre', async () => {
    const { fixture, dialog, find } = await render({ blocking: true, confirmLabel: 'Assinar' });
    expect(find('.paki-dialog__close')).toBeNull();
    expect(find('.paki-dialog__cancel')).toBeNull();
    expect(dialog.getAttribute('closedby')).toBe('none');

    const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    dialog.dispatchEvent(escape);
    expect(escape.defaultPrevented).toBe(true);
    const cancel = new Event('cancel', { cancelable: true });
    dialog.dispatchEvent(cancel);
    expect(cancel.defaultPrevented).toBe(true);
    dialog.click();
    expect(fixture.componentInstance.open()).toBe(true);

    let closed = 0;
    fixture.componentInstance.closed.subscribe(() => closed++);
    dialog.close();
    expect(dialog.open).toBe(true);
    expect(closed).toBe(0);
  });

  it('bloqueante fecha pela confirmação e libera o Esc', async () => {
    const { fixture, dialog, find } = await render({ blocking: true, confirmLabel: 'Assinar' });
    find('.paki-dialog__confirm')!.click();
    fixture.detectChanges();
    expect(dialog.open).toBe(false);
    const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    document.body.dispatchEvent(escape);
    expect(escape.defaultPrevented).toBe(false);
  });
});
