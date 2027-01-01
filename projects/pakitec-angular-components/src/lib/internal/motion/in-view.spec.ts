import { installFakeIntersectionObserver } from '../../../testing/motion-fakes';
import { PakiInViewState, observeInView } from './in-view';

describe('observeInView', () => {
  let io: ReturnType<typeof installFakeIntersectionObserver> | undefined;
  const element = document.createElement('div');

  afterEach(() => {
    io?.restore();
    io = undefined;
  });

  function watch() {
    io = installFakeIntersectionObserver();
    const states: PakiInViewState[] = [];
    const stop = observeInView(element, (state) => states.push(state))!;
    return { states, stop };
  }

  it('retorna null sem IntersectionObserver', () => {
    expect(observeInView(element, () => {})).toBeNull();
  });

  it('dispara com 20% do elemento visível', () => {
    const { states } = watch();

    io!.trigger(element, { intersecting: true, visibleHeight: 19, targetHeight: 100 });
    io!.trigger(element, { intersecting: true, visibleHeight: 20, targetHeight: 100 });
    io!.trigger(element, { intersecting: false });

    expect(states).toEqual([
      { intersecting: true, visible: false },
      { intersecting: true, visible: true },
      { intersecting: false, visible: false },
    ]);
  });

  it('dispara com 20% da janela quando o elemento é mais alto que ela', () => {
    const { states } = watch();
    const size = { intersecting: true, targetHeight: 10_000, viewportHeight: 800 };

    io!.trigger(element, { ...size, visibleHeight: 159 });
    io!.trigger(element, { ...size, visibleHeight: 160 });

    expect(states.map((state) => state.visible)).toEqual([false, true]);
  });

  it('desconecta o observer', () => {
    const { stop } = watch();

    stop();

    expect(io!.activeCount()).toBe(0);
  });
});
