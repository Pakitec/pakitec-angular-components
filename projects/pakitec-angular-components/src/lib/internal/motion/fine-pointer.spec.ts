import { Component, PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { FINE_POINTER_QUERY, installFakeMatchMedia } from '../../../testing/motion-fakes';
import { injectFinePointer, isHoverPointer } from './fine-pointer';

@Component({ template: '' })
class Host {
  readonly finePointer = injectFinePointer();
}

describe('ponteiro fino', () => {
  let media: ReturnType<typeof installFakeMatchMedia> | undefined;

  afterEach(() => {
    TestBed.resetTestingModule();
    media?.restore();
    media = undefined;
  });

  it('acompanha a media query e remove o ouvinte na destruição', () => {
    media = installFakeMatchMedia({ [FINE_POINTER_QUERY]: true });
    const fixture = TestBed.createComponent(Host);
    const { finePointer } = fixture.componentInstance;
    expect(finePointer()).toBe(true);

    media.set(FINE_POINTER_QUERY, false);
    expect(finePointer()).toBe(false);

    fixture.destroy();
    expect(media.list(FINE_POINTER_QUERY).listenerCount).toBe(0);
  });

  it('não lê a media query no servidor', () => {
    media = installFakeMatchMedia({ [FINE_POINTER_QUERY]: true });
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });

    expect(TestBed.createComponent(Host).componentInstance.finePointer()).toBe(false);
  });

  it('aceita mouse e caneta, e recusa toque', () => {
    const event = (pointerType: string) => ({ pointerType }) as PointerEvent;

    expect(isHoverPointer(event('mouse'))).toBe(true);
    expect(isHoverPointer(event('pen'))).toBe(true);
    expect(isHoverPointer(event('touch'))).toBe(false);
  });
});
