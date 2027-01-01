import { Component, PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { injectRenderOrigin } from './render-origin';

// `hydrated` e `client` numa hidratação real são cobertos por `ssr-hydration.spec.ts`.
@Component({ template: '' })
class Host {
  readonly origin = injectRenderOrigin();
}

describe('injectRenderOrigin', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('marca o host no servidor', () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    const fixture = TestBed.createComponent(Host);

    expect(fixture.componentInstance.origin).toBe('server');
    expect((fixture.nativeElement as Element).hasAttribute('data-paki-ssr')).toBe(true);
  });

  it('reconhece o item criado no navegador', () => {
    expect(TestBed.createComponent(Host).componentInstance.origin).toBe('client');
  });
});
