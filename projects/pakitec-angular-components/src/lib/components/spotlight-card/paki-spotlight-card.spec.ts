import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { hoverCardContract, point, renderCard } from '../../../testing/hover-card.contract';
import { settle } from '../../../testing/text-entrance.contract';
import { PakiSpotlightCard } from './paki-spotlight-card';

@Component({
  imports: [PakiSpotlightCard],
  template: `<paki-spotlight-card
    data-card
    [spotlightColor]="color()"
    [spotlightSize]="size()"
    [duration]="duration()"
    [animationDisabled]="disabled()"
  >
    <button type="button" (click)="clicks = clicks + 1">Assinar</button>
  </paki-spotlight-card>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly color = input('red');
  readonly size = input(300);
  readonly duration = input(200);
  readonly disabled = input(false);
  clicks = 0;
}

const variable = (card: HTMLElement, name: string) => card.style.getPropertyValue(name);

describe('PakiSpotlightCard', () => {
  hoverCardContract(Host, (card) => variable(card, '--paki-spotlight-x') === '150px');

  it('posiciona a luz sob o cursor, com os padrões', async () => {
    const { card } = await renderCard(Host);
    point(card, 'pointermove', 130, 180);

    expect(variable(card, '--paki-spotlight-x')).toBe('30px');
    expect(variable(card, '--paki-spotlight-y')).toBe('80px');
    expect(variable(card, '--paki-spotlight-size')).toBe('300px');
    expect(variable(card, '--paki-spotlight-duration')).toBe('200ms');
    expect(variable(card, '--paki-spotlight-color')).toBe('red');
  });

  it('aplica os limites e descarta cor inválida', async () => {
    const { fixture, card } = await renderCard(Host, {
      size: 9999,
      duration: -1,
      color: 'invalid',
    });
    expect(variable(card, '--paki-spotlight-size')).toBe('800px');
    expect(variable(card, '--paki-spotlight-duration')).toBe('0ms');
    expect(variable(card, '--paki-spotlight-color')).toBe('');

    fixture.componentRef.setInput('size', 1);
    await settle(fixture);
    expect(variable(card, '--paki-spotlight-size')).toBe('50px');
  });

  it('não captura cliques com a luz', async () => {
    const { card } = await renderCard(Host);
    const light = card.querySelector('.paki-spotlight__light')!;

    expect(getComputedStyle(light).pointerEvents).toBe('none');
  });
});
