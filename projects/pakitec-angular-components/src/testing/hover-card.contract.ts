/** Testes comuns aos cards que reagem ao cursor. Fora do build da biblioteca. */
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { FINE_POINTER_QUERY, REDUCED_MOTION_QUERY, installMotionFakes } from './motion-fakes';
import { settle } from './text-entrance.contract';

/** Card de 200 x 100 px na posição (100, 100). */
export async function renderCard<T>(type: Type<T>, inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(type);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  await settle(fixture);
  const card = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('[data-card]')!;
  card.getBoundingClientRect = () => ({ left: 100, top: 100, width: 200, height: 100 }) as DOMRect;
  return { fixture, card };
}

export function point(card: HTMLElement, type: string, x = 250, y = 120, pointerType = 'mouse') {
  const event = new document.defaultView!.MouseEvent(type, { clientX: x, clientY: y });
  Object.defineProperty(event, 'pointerType', { value: pointerType });
  card.dispatchEvent(event);
}

interface HoverHost {
  clicks: number;
}

/**
 * @param host Componente com um card marcado com `data-card`, um `button` dentro dele e a
 * entrada `disabled` ligada a `animationDisabled`.
 * @param effect Retorna `true` enquanto o efeito visual está aplicado.
 */
export function hoverCardContract(host: Type<HoverHost>, effect: (card: HTMLElement) => boolean) {
  let fakes: ReturnType<typeof installMotionFakes>;

  beforeEach(() => (fakes = installMotionFakes()));
  afterEach(() => {
    TestBed.resetTestingModule();
    fakes.restore();
  });

  const hover = async (inputs: Record<string, unknown> = {}) => {
    const rendered = await renderCard(host, inputs);
    point(rendered.card, 'pointermove');
    return rendered;
  };
  const isOn = (card: HTMLElement) => card.classList.contains('paki-hover--active') && effect(card);

  it('aplica o efeito com o mouse e o remove quando o cursor sai', async () => {
    const { card } = await hover();
    expect(isOn(card)).toBe(true);

    point(card, 'pointerleave');

    expect(card.classList.contains('paki-hover--active')).toBe(false);
  });

  it('ignora toque e encerra o efeito quando um híbrido é tocado', async () => {
    const { card } = await renderCard(host);
    point(card, 'pointerdown', 250, 120, 'touch');
    expect(card.classList.contains('paki-hover--active')).toBe(false);

    point(card, 'pointermove');
    point(card, 'pointerdown', 250, 120, 'touch');
    expect(card.classList.contains('paki-hover--active')).toBe(false);
  });

  it.each([
    ['desativado', { disabled: true }, {}],
    ['com movimento reduzido', {}, { [REDUCED_MOTION_QUERY]: true }],
    ['sem ponteiro fino', {}, { [FINE_POINTER_QUERY]: false }],
  ])('é um card comum %s', async (_name, inputs, media) => {
    for (const [query, value] of Object.entries(media)) fakes.media.set(query, value as boolean);
    const { card } = await hover(inputs);

    expect(card.classList.contains('paki-hover--ready')).toBe(false);
    expect(card.classList.contains('paki-hover--active')).toBe(false);
  });

  it('para de imediato e retoma quando a preferência muda', async () => {
    const { fixture, card } = await hover();

    fakes.media.set(REDUCED_MOTION_QUERY, true);
    await settle(fixture);
    expect(card.classList.contains('paki-hover--ready')).toBe(false);
    expect(card.classList.contains('paki-hover--active')).toBe(false);

    fakes.media.set(REDUCED_MOTION_QUERY, false);
    await settle(fixture);
    point(card, 'pointermove');
    expect(isOn(card)).toBe(true);
  });

  it('funciona sem matchMedia como card comum, sem erro', async () => {
    fakes.media.restore();
    const { card } = await hover();

    expect(card.classList.contains('paki-hover--active')).toBe(false);
  });

  it('mantém o botão utilizável e não muda foco nem tabulação', async () => {
    const { fixture, card } = await renderCard(host);
    const button = card.querySelector('button')!;
    button.focus();
    point(card, 'pointermove');
    button.click();

    expect(fixture.componentInstance.clicks).toBe(1);
    expect(document.activeElement).toBe(button);
    expect(card.querySelectorAll('[tabindex]')).toHaveLength(0);
    expect(card.hasAttribute('tabindex')).toBe(false);
    expect(card.textContent!.trim()).toBe('Assinar');
    card.querySelectorAll('span').forEach((span) => {
      expect(span.getAttribute('aria-hidden')).toBe('true');
    });
  });

  it('libera os ouvintes ao ser destruído', async () => {
    const { fixture, card } = await hover();
    const removed = vi.spyOn(card, 'removeEventListener');

    fixture.destroy();
    point(card, 'pointermove');

    for (const type of ['pointermove', 'pointerdown', 'pointerleave', 'pointercancel']) {
      expect(removed).toHaveBeenCalledWith(type, expect.any(Function));
    }
    expect(card.classList.contains('paki-hover--active')).toBe(false);
  });
}
