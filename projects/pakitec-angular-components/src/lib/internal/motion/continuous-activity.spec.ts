import {
  installFakeIntersectionObserver,
  installFakeVisibility,
} from '../../../testing/motion-fakes';
import { observeActivity } from './continuous-activity';

describe('observeActivity', () => {
  let io: ReturnType<typeof installFakeIntersectionObserver> | undefined;
  let visibility: ReturnType<typeof installFakeVisibility> | undefined;
  const element = document.createElement('div');

  afterEach(() => {
    io?.restore();
    visibility?.restore();
    io = visibility = undefined;
  });

  it('retorna null sem IntersectionObserver', () => {
    expect(observeActivity(element, () => {})).toBeNull();
  });

  it('pausa fora da tela ou com a aba oculta, sem repetir avisos', () => {
    io = installFakeIntersectionObserver();
    visibility = installFakeVisibility();
    const changes: boolean[] = [];
    observeActivity(element, (active) => changes.push(active));

    io.trigger(element, { intersecting: true });
    io.trigger(element, { intersecting: true });
    visibility.set(true);
    visibility.set(false);
    io.trigger(element, { intersecting: false });
    visibility.set(true);

    expect(changes).toEqual([true, false, true, false]);
  });

  it('remove o observer e o ouvinte', () => {
    io = installFakeIntersectionObserver();
    visibility = installFakeVisibility();
    const remove = vi.spyOn(document, 'removeEventListener');
    const onChange = vi.fn();
    const stop = observeActivity(element, onChange)!;

    stop();

    expect(io.activeCount()).toBe(0);
    expect(remove).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
    remove.mockRestore();
  });
});
