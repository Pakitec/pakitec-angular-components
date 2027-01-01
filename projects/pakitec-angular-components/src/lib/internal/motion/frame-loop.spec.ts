import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { installFakeFrames } from '../../../testing/motion-fakes';
import { injectFrameLoop } from './frame-loop';

@Component({ template: '' })
class Host {
  readonly frames: [number, number][] = [];
  readonly loop = injectFrameLoop((elapsed, delta) => this.frames.push([elapsed, delta]));
}

describe('injectFrameLoop', () => {
  let raf: ReturnType<typeof installFakeFrames>;

  beforeEach(() => (raf = installFakeFrames()));
  // `whenStable` encerra o quadro que o agendador do Angular pede na criação.
  async function create() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return fixture;
  }

  afterEach(() => {
    TestBed.resetTestingModule();
    raf.restore();
  });

  it('não agenda quadro antes de start', async () => {
    await create();

    expect(raf.pendingCount()).toBe(0);
  });

  it('pausa e retoma sem contar o tempo parado', async () => {
    const { loop, frames } = (await create()).componentInstance;
    loop.start();
    loop.start();
    expect(raf.pendingCount()).toBe(1);
    raf.step(100);
    raf.step(116);

    loop.stop();
    expect(raf.pendingCount()).toBe(0);
    expect(loop.running).toBe(false);
    loop.start();
    raf.step(5000);
    raf.step(5016);

    expect(frames).toEqual([
      [0, 0],
      [16, 16],
      [16, 0],
      [32, 16],
    ]);
  });

  it('zera o tempo com reset', async () => {
    const { loop, frames } = (await create()).componentInstance;
    loop.start();
    raf.step(100);
    raf.step(200);

    loop.reset();
    raf.step(300);

    expect(frames.at(-1)).toEqual([0, 0]);
  });

  it('cancela o quadro na destruição e não volta a iniciar', async () => {
    const fixture = await create();
    const { loop } = fixture.componentInstance;
    loop.start();

    fixture.destroy();

    expect(raf.pendingCount()).toBe(0);
    expect(loop.start()).toBe(false);
    expect(raf.pendingCount()).toBe(0);
  });
});
