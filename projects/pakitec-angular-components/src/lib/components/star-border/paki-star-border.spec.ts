import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { REDUCED_MOTION_QUERY, installMotionFakes } from '../../../testing/motion-fakes';
import { settle } from '../../../testing/text-entrance.contract';
import { PakiButton } from '../button/paki-button';
import { PakiStarBorder } from './paki-star-border';

@Component({
  imports: [PakiStarBorder, PakiButton],
  template: `
    @if (shown()) {
      <button
        type="button"
        class="alvo"
        style="border-radius: 12px"
        pakiButton
        pakiStarBorder
        [loading]="loading()"
        [disabled]="off()"
        [starBorderColor]="color()"
        [starBorderDuration]="duration()"
        [starBorderDelay]="delay()"
        [starBorderThickness]="thickness()"
        [starBorderDisabled]="disabled()"
        (click)="clicks = clicks + 1"
      >
        Assinar
      </button>
    }
    <input pakiStarBorder />
    <img pakiStarBorder alt="" />
    <div class="fixo" style="position: absolute; overflow: hidden" pakiStarBorder>Card</div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly shown = signal(true);
  readonly loading = signal(false);
  readonly off = signal(false);
  readonly color = signal('var(--color-accent, #4f46e5)');
  readonly duration = signal(6000);
  readonly delay = signal(0);
  readonly thickness = signal(2);
  readonly disabled = signal(false);
  clicks = 0;
}

describe('PakiStarBorder', () => {
  let fakes: ReturnType<typeof installMotionFakes>;
  let original: PropertyDescriptor | undefined;

  const propertySupport = (supported: boolean) =>
    Object.defineProperty(document.defaultView!, 'CSSPropertyRule', {
      configurable: true,
      writable: true,
      value: supported ? class {} : undefined,
    });

  beforeEach(() => {
    fakes = installMotionFakes();
    original = Object.getOwnPropertyDescriptor(document.defaultView!, 'CSSPropertyRule');
    propertySupport(true);
  });
  afterEach(() => {
    TestBed.resetTestingModule();
    if (original) Object.defineProperty(document.defaultView!, 'CSSPropertyRule', original);
    else Reflect.deleteProperty(document.defaultView!, 'CSSPropertyRule');
    fakes.restore();
  });

  const render = async (inputs: Partial<Record<keyof Host, unknown>> = {}) => {
    const fixture = TestBed.createComponent(Host);
    for (const [name, value] of Object.entries(inputs)) {
      (fixture.componentInstance[name as keyof Host] as { set(v: unknown): void }).set(value);
    }
    await settle(fixture);
    const root = fixture.nativeElement as HTMLElement;
    const button = root.querySelector<HTMLButtonElement>('button')!;
    const layer = button?.querySelector<HTMLElement>('.paki-star-border')!;
    const show = async (intersecting: boolean) => {
      fakes.intersection.trigger(button, { intersecting });
      await settle(fixture);
    };
    return { fixture, root, button, layer, show };
  };

  // Só o botão: o `div` fixo da página de teste também observa a tela.
  const observing = (element: Element) =>
    fakes.intersection.instances.filter((observer) => observer.elements.has(element)).length;
  // O `MutationObserver` avisa depois do ciclo do Angular.
  const flush = async (fixture: ComponentFixture<Host>) => {
    await settle(fixture);
    await new Promise((resolve) => setTimeout(resolve));
    await settle(fixture);
  };
  const classes = (layer: HTMLElement) => [...layer.classList];
  const STATIC = ['paki-star-border'];
  const PAUSED = [...STATIC, 'paki-star-border--animated'];
  const RUNNING = [...PAUSED, 'paki-star-border--running'];
  const variable = (layer: HTMLElement, name: string) =>
    layer.style.getPropertyValue(`--paki-star-border-${name}`);

  it('anexa um span decorativo, fora da leitura e do foco, e carrega o estilo', async () => {
    const { button, layer } = await render();

    expect(button.querySelectorAll('.paki-star-border')).toHaveLength(1);
    expect(layer.getAttribute('aria-hidden')).toBe('true');
    expect(layer.hasAttribute('tabindex')).toBe(false);
    expect(layer.childNodes).toHaveLength(0);
    expect(button.textContent!.trim()).toBe('Assinar');
    const css = [...document.querySelectorAll('style')].map((style) => style.textContent).join('');
    expect(css).toContain('paki-star-border-turn');
  });

  it('preserva o raio, o foco visível, o teclado e o clique', async () => {
    const { fixture, button, layer } = await render();
    button.focus();
    button.click();

    expect(button.style.borderRadius).toBe('12px');
    expect(layer.style.borderRadius).toBe('');
    expect(button.style.outline).toBe('');
    expect(button.style.boxShadow).toBe('');
    expect(button.hasAttribute('tabindex')).toBe(false);
    expect(document.activeElement).toBe(button);
    expect(fixture.componentInstance.clicks).toBe(1);
  });

  it('define position relative só quando o elemento é static', async () => {
    const { root, button } = await render();
    const fixed = root.querySelector<HTMLElement>('.fixo')!;

    expect(button.style.position).toBe('relative');
    expect(fixed.style.position).toBe('absolute');
    expect(variable(fixed.querySelector('span')!, 'inset')).toBe('');
  });

  it('deixa original o elemento sem filhos', async () => {
    const { root } = await render();

    for (const element of root.querySelectorAll<HTMLElement>('input, img')) {
      expect(element.childNodes).toHaveLength(0);
      expect(element.getAttribute('style')).toBeNull();
    }
  });

  it('gira só com o elemento na tela e a aba visível', async () => {
    const { fixture, layer, show } = await render();
    expect(classes(layer)).toEqual(PAUSED);

    await show(true);
    expect(classes(layer)).toEqual(RUNNING);

    fakes.visibility.set(true);
    await settle(fixture);
    expect(classes(layer)).toEqual(PAUSED);
    fakes.visibility.set(false);
    await show(false);
    expect(classes(layer)).toEqual(PAUSED);
    expect(fakes.frames.pendingCount()).toBe(0);
  });

  it('aplica padrões, limites e cor inválida', async () => {
    const { fixture, layer } = await render();
    expect(variable(layer, 'color')).toBe('var(--color-accent, #4f46e5)');
    expect(variable(layer, 'duration')).toBe('6000ms');
    expect(variable(layer, 'delay')).toBe('0ms');
    expect(variable(layer, 'thickness')).toBe('2px');

    const host = fixture.componentInstance;
    host.color.set('invalid');
    host.duration.set(1);
    host.delay.set(99999);
    host.thickness.set(99);
    await settle(fixture);
    expect(variable(layer, 'color')).toBe('');
    expect(variable(layer, 'duration')).toBe('2000ms');
    expect(variable(layer, 'delay')).toBe('10000ms');
    expect(variable(layer, 'thickness')).toBe('6px');

    host.duration.set(Number.NaN);
    host.color.set('red');
    await settle(fixture);
    expect(variable(layer, 'duration')).toBe('6000ms');
    expect(variable(layer, 'color')).toBe('red');
  });

  it('para a borda com o elemento desabilitado e retoma depois', async () => {
    const { fixture, layer, show } = await render({ off: true });
    await show(true);
    expect(classes(layer)).toEqual(STATIC);

    fixture.componentInstance.off.set(false);
    await flush(fixture);
    await show(true);
    expect(classes(layer)).toEqual(RUNNING);
  });

  it('para a borda do paki-button em carregamento', async () => {
    const { fixture, button, layer, show } = await render();
    await show(true);

    fixture.componentInstance.loading.set(true);
    await flush(fixture);

    expect(button.disabled).toBe(true);
    expect(classes(layer)).toEqual(STATIC);
    expect(button.contains(layer)).toBe(true);
  });

  it('mostra a versão estática com desativação durante o uso', async () => {
    const { fixture, button, layer, show } = await render();
    await show(true);

    fixture.componentInstance.disabled.set(true);
    await settle(fixture);

    expect(classes(layer)).toEqual(STATIC);
    expect(observing(button)).toBe(0);
  });

  it('respeita o movimento reduzido, inclusive quando muda durante o uso', async () => {
    const { fixture, layer, show } = await render();
    await show(true);

    fakes.media.set(REDUCED_MOTION_QUERY, true);
    await settle(fixture);
    expect(classes(layer)).toEqual(STATIC);

    fakes.media.set(REDUCED_MOTION_QUERY, false);
    await settle(fixture);
    await show(true);
    expect(classes(layer)).toEqual(RUNNING);
  });

  it('mantém a borda parada sem @property', async () => {
    propertySupport(false);
    const { button, layer, show } = await render();
    await show(true);

    expect(classes(layer)).toEqual(STATIC);
    expect(observing(button)).toBe(0);
  });

  it('libera o span, a posição e os observers ao ser destruído', async () => {
    const { fixture, button, show } = await render();
    await show(true);

    fixture.componentInstance.shown.set(false);
    await settle(fixture);

    expect(button.querySelector('.paki-star-border')).toBeNull();
    expect(button.style.position).toBe('');
    expect(observing(button)).toBe(0);
  });
});
