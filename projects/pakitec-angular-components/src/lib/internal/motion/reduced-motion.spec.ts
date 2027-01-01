import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { REDUCED_MOTION_QUERY, installFakeMatchMedia } from '../../../testing/motion-fakes';
import { injectReducedMotion } from './reduced-motion';

@Component({ template: '' })
class Host {
  readonly reducedMotion = injectReducedMotion();
}

describe('injectReducedMotion', () => {
  let media: ReturnType<typeof installFakeMatchMedia> | undefined;

  afterEach(() => {
    TestBed.resetTestingModule();
    media?.restore();
    media = undefined;
  });

  it('assume movimento reduzido sem matchMedia', () => {
    expect(TestBed.createComponent(Host).componentInstance.reducedMotion()).toBe(true);
  });

  it('acompanha a troca da preferência e remove o ouvinte na destruição', () => {
    media = installFakeMatchMedia();
    const fixture = TestBed.createComponent(Host);
    const { reducedMotion } = fixture.componentInstance;
    expect(reducedMotion()).toBe(false);

    media.set(REDUCED_MOTION_QUERY, true);
    expect(reducedMotion()).toBe(true);
    media.set(REDUCED_MOTION_QUERY, false);
    expect(reducedMotion()).toBe(false);

    fixture.destroy();
    expect(media.list(REDUCED_MOTION_QUERY).listenerCount).toBe(0);
  });
});
