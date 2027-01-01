import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { REDUCED_MOTION_QUERY, installMotionFakes } from '../../../testing/motion-fakes';
import { readableText, renderText, settle } from '../../../testing/text-entrance.contract';
import { PakiCountUp } from './paki-count-up';

@Component({
  imports: [PakiCountUp],
  // O atributo simula o host que o servidor renderizou.
  template: '<paki-count-up data-paki-ssr [value]="100" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HydratedHost {}

describe('PakiCountUp', () => {
  let fakes: ReturnType<typeof installMotionFakes>;
  let time: number;

  beforeEach(() => {
    fakes = installMotionFakes();
    time = 0;
  });
  afterEach(() => {
    TestBed.resetTestingModule();
    fakes.restore();
  });

  /** Número visível: o intermediário durante a contagem, o final fora dela. */
  const shown = (host: Element) => {
    const live = host.classList.contains('paki-count-up--live');
    return host.querySelector(`.paki-count-up__${live ? 'live' : 'value'}`)!.textContent;
  };
  const counting = (host: Element) => host.classList.contains('paki-count-up--live');

  const render = async (inputs: Record<string, unknown> = {}) => {
    const { fixture, host } = await renderText(PakiCountUp, { value: 100, ...inputs });
    await settle(fixture);
    const see = (intersecting: boolean, visibleHeight?: number) =>
      fakes.intersection.trigger(host, { intersecting, visibleHeight });
    const set = async (name: string, value: unknown) => {
      fixture.componentRef.setInput(name, value);
      await settle(fixture);
    };
    return { fixture, host, see, set };
  };

  /** Avança o relógio em quadros. O primeiro quadro de um laço novo tem intervalo zero. */
  const advance = (ms: number) => {
    fakes.frames.step(time);
    fakes.frames.step((time += ms));
  };

  it('mostra o valor inicial até entrar na tela e lê só o valor final', async () => {
    const { host, see } = await render();

    expect(shown(host)).toBe('0');
    expect(readableText(host)).toBe('100');
    see(true, 10);
    advance(3000);
    expect(shown(host)).toBe('0');
  });

  it('conta por tempo decorrido e termina exatamente no valor final', async () => {
    const { host, see } = await render();

    see(true);
    advance(1000);
    expect(shown(host)).toBe('88');
    expect(readableText(host)).toBe('100');

    advance(1000);
    expect(shown(host)).toBe('100');
    expect(counting(host)).toBe(false);
    expect(host.textContent).toBe('100');
  });

  it('formata "R$ 1.234,50"', async () => {
    const { host, see } = await render({ value: 1234.5, decimals: 2, prefix: 'R$ ' });
    expect(shown(host)).toBe('R$ 0,00');

    see(true);
    advance(2000);

    expect(host.textContent).toBe('R$ 1.234,50');
  });

  it('aplica sufixo, localidade e separador de milhar', async () => {
    const { host, set } = await render({
      value: 1234567,
      locale: 'en-US',
      suffix: ' km',
      animationDisabled: true,
    });
    expect(shown(host)).toBe('1,234,567 km');

    await set('useGrouping', false);
    expect(shown(host)).toBe('1234567 km');
  });

  it.each(['não é uma localidade', 'zz', ''])('usa pt-BR com a localidade "%s"', async (locale) => {
    const { host } = await render({ value: 1234.5, decimals: 1, locale, duration: 0 });

    expect(shown(host)).toBe('1.234,5');
  });

  it.each([
    [{ decimals: -1 }, '2'],
    [{ decimals: 99 }, '1,500000'],
    [{ decimals: NaN }, '2'],
  ])('limita as casas decimais com %o', async (inputs, expected) => {
    const { host } = await render({ value: 1.5, duration: 0, ...inputs });

    expect(shown(host)).toBe(expected);
  });

  it.each([-0, -0.2])('não mostra sinal quando %s arredonda para zero', async (value) => {
    const { host } = await render({ value, duration: 0 });

    expect(shown(host)).toBe('0');
  });

  it.each([null, undefined, NaN, Infinity, -Infinity, '', 'abc'])(
    'mostra travessão, sem prefixo e sufixo, com o valor %s',
    async (value) => {
      const { host, see } = await render({ value, prefix: 'R$ ', suffix: ' km' });
      see(true);
      advance(3000);

      expect(host.textContent).toBe('—');
      expect(counting(host)).toBe(false);
    },
  );

  it('conta a partir de `from` quando o valor válido chega depois de um inválido', async () => {
    const { host, see, set } = await render({ value: null, from: 50 });
    see(true);

    await set('value', 100);

    expect(shown(host)).toBe('50');
    advance(2000);
    expect(shown(host)).toBe('100');
  });

  it('interrompe a contagem quando o valor fica inválido', async () => {
    const { host, see, set } = await render();
    see(true);
    advance(500);

    await set('value', null);

    expect(host.textContent).toBe('—');
    expect(fakes.frames.pendingCount()).toBe(0);
  });

  it('segue do número exibido até o novo valor, com duração completa', async () => {
    const { host, see, set } = await render();
    see(true);
    advance(1000);

    await set('value', 200);

    expect(shown(host)).toBe('88');
    expect(readableText(host)).toBe('200');
    advance(1999);
    expect(counting(host)).toBe(true);
    advance(1);
    expect(shown(host)).toBe('200');
    expect(counting(host)).toBe(false);
  });

  it('avança mesmo com o valor trocando a cada quadro', async () => {
    const { host, see, set } = await render();
    see(true);
    fakes.frames.step(0);

    for (let step = 1; step <= 5; step++) {
      fakes.frames.step(step * 100);
      await set('value', 100 + step);
    }

    expect(Number(shown(host))).toBeGreaterThan(30);
  });

  it('conta do valor exibido após o fim, se estiver na tela', async () => {
    const { host, see, set } = await render();
    see(true);
    advance(2000);

    await set('value', 0);

    expect(shown(host)).toBe('100');
    advance(1000);
    expect(shown(host)).toBe('13');
    advance(1000);
    expect(shown(host)).toBe('0');
  });

  it('mostra o novo valor de imediato fora da tela, após o fim', async () => {
    const { host, see, set } = await render();
    see(true);
    advance(2000);
    see(false);

    await set('value', 500);

    expect(shown(host)).toBe('500');
    expect(counting(host)).toBe(false);
  });

  it('conta em ordem decrescente e aceita negativos, sem passar do final', async () => {
    const { host, see } = await render({ value: -10, from: 10 });
    const numbers: number[] = [];

    see(true);
    fakes.frames.step(0);
    for (let at = 100; at <= 2000; at += 100) {
      fakes.frames.step(at);
      numbers.push(Number(shown(host)!.replace('−', '-')));
    }

    expect(numbers).toEqual([...numbers].sort((a, b) => b - a));
    expect(Math.min(...numbers)).toBe(-10);
    expect(shown(host)).not.toBe('-0');
    expect(counting(host)).toBe(false);
  });

  it('espera o atraso antes de contar', async () => {
    const { host, see } = await render({ delay: 500 });
    see(true);

    advance(500);
    expect(shown(host)).toBe('0');
    advance(2000);
    expect(shown(host)).toBe('100');
  });

  it('limita a duração a 10000 ms', async () => {
    const { host, see } = await render({ duration: 99999 });
    see(true);

    advance(9999);
    expect(counting(host)).toBe(true);
    advance(1);
    expect(counting(host)).toBe(false);
  });

  it('mostra o valor final de imediato com duração 0', async () => {
    const { host } = await render({ duration: 0, delay: 5000 });

    expect(shown(host)).toBe('100');
    expect(counting(host)).toBe(false);
  });

  it('não conta com movimento reduzido e não repete a entrada depois', async () => {
    fakes.media.set(REDUCED_MOTION_QUERY, true);
    const { fixture, host, see, set } = await render();
    expect(shown(host)).toBe('100');

    fakes.media.set(REDUCED_MOTION_QUERY, false);
    await settle(fixture);
    see(true);
    expect(counting(host)).toBe(false);

    await set('value', 200);
    expect(counting(host)).toBe(true);
  });

  it.each(['reduced', 'disabled'])(
    'vai ao estado final no meio da contagem (%s)',
    async (cause) => {
      const { fixture, host, see, set } = await render();
      see(true);
      advance(500);

      if (cause === 'disabled') await set('animationDisabled', true);
      else {
        fakes.media.set(REDUCED_MOTION_QUERY, true);
        await settle(fixture);
      }

      expect(shown(host)).toBe('100');
      expect(counting(host)).toBe(false);
      expect(fakes.frames.pendingCount()).toBe(0);
    },
  );

  it('vai ao valor final quando a aba fica oculta', async () => {
    const { fixture, host, see } = await render();
    see(true);
    advance(500);

    fakes.visibility.set(true);
    await settle(fixture);

    expect(shown(host)).toBe('100');
    expect(fakes.frames.pendingCount()).toBe(0);
  });

  it('não esconde o valor quando é criado com a aba oculta', async () => {
    fakes.visibility.set(true);

    const { host } = await render();

    expect(shown(host)).toBe('100');
  });

  it('mantém o valor final no item hidratado que já está visível', async () => {
    const { host } = await renderText(HydratedHost, {});
    const item = host.querySelector('paki-count-up')!;
    expect(shown(item)).toBe('100');

    fakes.intersection.trigger(item, { intersecting: true });

    expect(shown(item)).toBe('100');
    expect(counting(item)).toBe(false);
  });

  it('conta o item hidratado que estava fora da tela', async () => {
    const { host } = await renderText(HydratedHost, {});
    const item = host.querySelector('paki-count-up')!;

    fakes.intersection.trigger(item, { intersecting: false });
    expect(shown(item)).toBe('0');
    fakes.intersection.trigger(item, { intersecting: true });
    advance(2000);

    expect(shown(item)).toBe('100');
  });

  it.each(['IntersectionObserver', 'requestAnimationFrame'])(
    'mostra o valor final sem %s',
    async (property) => {
      const targets = [...new Set<object>([globalThis, document.defaultView!])];
      const originals = targets.map((item) => Object.getOwnPropertyDescriptor(item, property)!);
      targets.forEach((item) =>
        Object.defineProperty(item, property, { configurable: true, value: undefined }),
      );
      try {
        // Sem `requestAnimationFrame`, o agendador do Angular também não funciona.
        const fixture = TestBed.createComponent(PakiCountUp);
        fixture.componentRef.setInput('value', 100);
        fixture.detectChanges();
        const host = fixture.nativeElement as HTMLElement;
        if (property === 'requestAnimationFrame') {
          fakes.intersection.trigger(host, { intersecting: true });
        }

        expect(shown(host)).toBe('100');
        expect(counting(host)).toBe(false);
      } finally {
        targets.forEach((item, i) => Object.defineProperty(item, property, originals[i]));
      }
    },
  );

  it('não cria alvo de foco', async () => {
    const { host } = await render();

    expect(host.hasAttribute('tabindex')).toBe(false);
    expect(host.querySelector('[tabindex], a, button, input')).toBeNull();
  });

  it('libera observer, ouvinte e quadro ao ser destruído', async () => {
    const removed = vi.spyOn(document, 'removeEventListener');
    const { fixture, see } = await render();
    see(true);

    fixture.destroy();

    expect(fakes.intersection.activeCount()).toBe(0);
    expect(fakes.frames.pendingCount()).toBe(0);
    expect(removed).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
    removed.mockRestore();
  });
});
