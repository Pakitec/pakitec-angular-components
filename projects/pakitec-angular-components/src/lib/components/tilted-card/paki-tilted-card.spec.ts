import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { hoverCardContract, point, renderCard } from '../../../testing/hover-card.contract';
import { PakiTiltedCard } from './paki-tilted-card';

@Component({
  imports: [PakiTiltedCard],
  template: `<paki-tilted-card
    data-card
    [maxTilt]="tilt()"
    [scale]="scale()"
    [glare]="glare()"
    [glareOpacity]="opacity()"
    [duration]="duration()"
    [animationDisabled]="disabled()"
  >
    <button type="button" (click)="clicks = clicks + 1">Assinar</button>
  </paki-tilted-card>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly tilt = input(10);
  readonly scale = input(1.02);
  readonly glare = input(true);
  readonly opacity = input(0.1);
  readonly duration = input(300);
  readonly disabled = input(false);
  clicks = 0;
}

const inner = (card: HTMLElement) => card.querySelector<HTMLElement>('.paki-tilted__card')!;

describe('PakiTiltedCard', () => {
  hoverCardContract(Host, (card) => inner(card).style.transform !== '');

  it('inclina conforme a posição do cursor', async () => {
    const { card } = await renderCard(Host);

    point(card, 'pointermove', 300, 100);
    expect(inner(card).style.transform).toBe(
      'perspective(1000px) rotateX(10deg) rotateY(10deg) scale(1.02)',
    );
    point(card, 'pointermove', 200, 150);
    expect(inner(card).style.transform).toBe(
      'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1.02)',
    );
    expect(card.style.transform).toBe('');
  });

  it('volta à posição plana em 300 ms quando o cursor sai', async () => {
    const { card } = await renderCard(Host);
    point(card, 'pointermove');

    point(card, 'pointerleave');

    expect(inner(card).style.transform).toBe('');
    expect(card.classList.contains('paki-hover--ready')).toBe(true);
    expect(card.style.getPropertyValue('--paki-tilted-duration')).toBe('300ms');
  });

  it('aplica os limites', async () => {
    const { card } = await renderCard(Host, { tilt: 90, scale: 3, opacity: 1, duration: 5000 });
    point(card, 'pointermove', 300, 200);

    expect(inner(card).style.transform).toBe(
      'perspective(1000px) rotateX(-20deg) rotateY(20deg) scale(1.1)',
    );
    expect(card.style.getPropertyValue('--paki-tilted-glare-opacity')).toBe('0.5');
    expect(card.style.getPropertyValue('--paki-tilted-duration')).toBe('1000ms');
  });

  it('mostra o brilho sem capturar cliques e permite desligá-lo', async () => {
    const { card } = await renderCard(Host);
    const glare = card.querySelector('.paki-tilted__glare')!;
    expect(getComputedStyle(glare).pointerEvents).toBe('none');

    const other = await renderCard(Host, { glare: false });
    expect(other.card.querySelector('.paki-tilted__glare')).toBeNull();
  });
});
