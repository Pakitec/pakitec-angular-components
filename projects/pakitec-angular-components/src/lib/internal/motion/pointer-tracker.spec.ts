import { TestBed } from '@angular/core/testing';

import { PakiPointerTracker } from './pointer-tracker';

describe('PakiPointerTracker', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    TestBed.resetTestingModule();
  });

  // O evento vem da janela do documento: com `isolate: false`, o global pode ser outro.
  const fire = (type: string, init: MouseEventInit = {}) =>
    document.dispatchEvent(new document.defaultView!.MouseEvent(type, init));

  it('usa um só ouvinte e o remove quando a última assinatura termina', () => {
    const tracker = TestBed.inject(PakiPointerTracker);
    const added = vi.spyOn(document, 'addEventListener');
    const removed = vi.spyOn(document, 'removeEventListener');
    const first = vi.fn();
    const second = vi.fn();

    const stopFirst = tracker.subscribe(first);
    const stopSecond = tracker.subscribe(second);
    fire('pointermove');

    expect(added.mock.calls.filter(([type]) => type === 'pointermove')).toHaveLength(1);
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);

    stopFirst();
    stopFirst();
    expect(removed).not.toHaveBeenCalled();

    stopSecond();
    fire('pointermove');
    expect(removed).toHaveBeenCalledWith('pointermove', expect.any(Function));
    expect(removed).toHaveBeenCalledWith('pointerout', expect.any(Function));
    expect(second).toHaveBeenCalledTimes(1);
  });

  it('avisa com null quando o ponteiro sai da janela', () => {
    const listener = vi.fn();
    const stop = TestBed.inject(PakiPointerTracker).subscribe(listener);

    fire('pointerout', { relatedTarget: document.body });
    expect(listener).not.toHaveBeenCalled();
    fire('pointerout');
    expect(listener).toHaveBeenCalledWith(null);
    stop();
  });
});
