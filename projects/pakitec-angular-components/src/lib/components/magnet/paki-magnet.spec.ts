import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import {
  FINE_POINTER_QUERY,
  REDUCED_MOTION_QUERY,
  installMotionFakes,
} from '../../../testing/motion-fakes';
import { settle } from '../../../testing/text-entrance.contract';
import { PakiMagnet } from './paki-magnet';

@Component({
  imports: [PakiMagnet],
  template: `<button
    type="button"
    pakiMagnet
    [disabled]="off()"
    [magnetStrength]="strength()"
    [magnetRadius]="radius()"
    [magnetMaxOffset]="max()"
    [magnetDuration]="duration()"
    [magnetDisabled]="disabled()"
    (click)="clicks = clicks + 1"
  >
    Salvar
  </button>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly off = signal(false);
  readonly strength = signal(0.3);
  readonly radius = signal(80);
  readonly max = signal(12);
  readonly duration = signal(300);
  readonly disabled = signal(false);
  clicks = 0;
}

describe('PakiMagnet', () => {
  let fakes: ReturnType<typeof installMotionFakes>;

  beforeEach(() => (fakes = installMotionFakes()));
  afterEach(() => {
    TestBed.resetTestingModule();
    fakes.restore();
  });

  const move = (clientX: number, clientY: number, pointerType = 'mouse') => {
    const event = new document.defaultView!.MouseEvent('pointermove', { clientX, clientY });
    Object.defineProperty(event, 'pointerType', { value: pointerType });
    document.dispatchEvent(event);
  };

  const render = async (inputs: Partial<Record<keyof Host, unknown>> = {}) => {
    const fixture = TestBed.createComponent(Host);
    for (const [name, value] of Object.entries(inputs)) {
      (fixture.componentInstance[name as keyof Host] as { set(v: unknown): void }).set(value);
    }
    await settle(fixture);
    const button = (fixture.nativeElement as HTMLElement).querySelector('button')!;
    // Botão de 100 x 40 px na posição (100, 100), deslocado pelo `translate` aplicado.
    button.getBoundingClientRect = () => {
      const [x = 0, y = 0] = button.style.translate.split(' ').map((v) => parseFloat(v) || 0);
      return { left: 100 + x, top: 100 + y, width: 100, height: 40 } as DOMRect;
    };
    return { fixture, button };
  };

  it('desloca na direção do cursor, medindo da posição original', async () => {
    const { button } = await render();

    move(160, 130);
    expect(button.style.translate).toBe('3px 3px');
    move(160, 130);
    expect(button.style.translate).toBe('3px 3px');
    expect(button.style.transform).toBe('');
  });

  it('limita o deslocamento a 12 px', async () => {
    const { button } = await render();

    move(270, 120);

    expect(button.style.translate).toBe('12px 0px');
  });

  it('respeita o alcance além das bordas e volta em 300 ms', async () => {
    const { button } = await render();
    move(281, 120);
    expect(button.style.translate).toBe('');

    move(280, 120);
    move(281, 120);

    expect(button.style.translate).toBe('');
    expect(fakes.animate.animations).toHaveLength(1);
    expect(fakes.animate.animations[0].keyframes).toEqual([
      { translate: '12px 0px' },
      { translate: '0px' },
    ]);
    expect(fakes.animate.animations[0].options).toMatchObject({ duration: 300 });

    move(280, 120);
    expect(fakes.animate.animations[0].playState).toBe('idle');
  });

  it('não interrompe o retorno quando o cursor continua fora do alcance', async () => {
    const { button } = await render();
    move(280, 120);
    move(900, 900);
    const [returning] = fakes.animate.animations;
    returning.currentTime = 120;

    move(901, 900);

    expect(returning.playState).toBe('running');
    expect(returning.currentTime).toBe(120);
    expect(button.style.translate).toBe('');
  });

  it('volta quando o ponteiro sai da janela', async () => {
    const { button } = await render({ duration: 0 });
    move(170, 120);

    document.dispatchEvent(new document.defaultView!.MouseEvent('pointerout'));

    expect(button.style.translate).toBe('');
    expect(fakes.animate.animations).toEqual([]);
  });

  it('aplica limites e padrão', async () => {
    const { button } = await render({ strength: 9, radius: 999, max: 999 });
    move(401, 120);
    expect(button.style.translate).toBe('');
    move(399, 120);
    expect(button.style.translate).toBe('24px 0px');
  });

  it('soma o translate da aplicação e o devolve ao sair', async () => {
    const { button } = await render({ duration: 0 });
    button.style.translate = '5px';

    move(250, 120);
    expect(button.style.translate).not.toBe('5px');
    expect(button.style.translate).toContain('px');

    move(900, 900);
    expect(button.style.translate).toBe('5px');
  });

  it('compõe o translate calculado da aplicação', async () => {
    const { button } = await render();
    const view = document.defaultView!;
    const spy = vi
      .spyOn(view, 'getComputedStyle')
      .mockReturnValue({ translate: '-50% calc(10% - 2px)' } as CSSStyleDeclaration);
    const written: string[] = [];
    Object.defineProperty(button.style, 'translate', {
      configurable: true,
      get: () => written.at(-1) ?? '',
      set: (value: string) => written.push(value),
    });
    button.getBoundingClientRect = () =>
      ({ left: 100, top: 100, width: 100, height: 40 }) as DOMRect;

    move(170, 120);

    expect(written).toEqual(['calc(-50% + 6px) calc(calc(10% - 2px) + 0px)']);
    spy.mockRestore();
  });

  it('não muda foco nem impede o clique', async () => {
    const { fixture, button } = await render();
    button.focus();
    move(170, 120);
    button.click();

    expect(fixture.componentInstance.clicks).toBe(1);
    expect(button.hasAttribute('tabindex')).toBe(false);
    expect(document.activeElement).toBe(button);
  });

  it('não move elemento desabilitado e devolve o que estava deslocado', async () => {
    const { fixture, button } = await render({ off: true });
    move(170, 120);
    expect(button.style.translate).toBe('');

    fixture.componentInstance.off.set(false);
    await settle(fixture);
    move(170, 120);
    expect(button.style.translate).not.toBe('');

    fixture.componentInstance.off.set(true);
    await settle(fixture);
    expect(button.style.translate).toBe('');

    button.removeAttribute('disabled');
    button.setAttribute('aria-disabled', 'true');
    move(170, 120);
    expect(button.style.translate).toBe('');
  });

  it('ignora toque', async () => {
    const { button } = await render();
    move(170, 120, 'touch');
    expect(button.style.translate).toBe('');
  });

  it.each([
    ['desativado', { disabled: true }, {}],
    ['com movimento reduzido', {}, { [REDUCED_MOTION_QUERY]: true }],
    ['sem ponteiro fino', {}, { [FINE_POINTER_QUERY]: false }],
  ])('fica parado %s', async (_name, inputs, media) => {
    for (const [query, value] of Object.entries(media)) fakes.media.set(query, value as boolean);
    const { button } = await render(inputs);

    move(170, 120);

    expect(button.style.translate).toBe('');
  });

  it('para de imediato e retoma quando a preferência muda', async () => {
    const { fixture, button } = await render();
    move(170, 120);

    fakes.media.set(REDUCED_MOTION_QUERY, true);
    await settle(fixture);
    expect(button.style.translate).toBe('');
    expect(fakes.animate.animations).toEqual([]);

    fakes.media.set(REDUCED_MOTION_QUERY, false);
    await settle(fixture);
    move(170, 120);
    expect(button.style.translate).toBe('6px 0px');
  });

  it('libera ouvintes e animações ao ser destruído', async () => {
    const removed = vi.spyOn(document, 'removeEventListener');
    const { fixture, button } = await render();
    move(170, 120);
    move(900, 900);

    fixture.destroy();

    expect(removed).toHaveBeenCalledWith('pointermove', expect.any(Function));
    expect(fakes.animate.animations[0].playState).toBe('idle');
    expect(button.style.translate).toBe('');
    removed.mockRestore();
  });
});
