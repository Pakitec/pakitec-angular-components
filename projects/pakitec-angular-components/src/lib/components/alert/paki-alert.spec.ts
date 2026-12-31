import { TestBed } from '@angular/core/testing';
import { PakiAlert } from './paki-alert';

describe('PakiAlert', () => {
  it.each([
    ['info', 'status'],
    ['success', 'status'],
    ['warning', 'status'],
    ['error', 'alert'],
  ])('usa na variação %s o papel %s', (variant, role) => {
    const fixture = TestBed.createComponent(PakiAlert);
    fixture.componentRef.setInput('variant', variant);
    fixture.detectChanges();
    expect(fixture.nativeElement.getAttribute('role')).toBe(role);
    expect(fixture.nativeElement.classList).toContain(`paki-alert--${variant}`);
  });

  it('não anuncia quando silencioso', () => {
    const fixture = TestBed.createComponent(PakiAlert);
    fixture.componentRef.setInput('silent', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.hasAttribute('role')).toBe(false);
  });
});
