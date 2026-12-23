import { TestBed } from '@angular/core/testing';
import { PakiSpinner } from './paki-spinner';

describe('PakiSpinner', () => {
  it('anuncia o rótulo', () => {
    const fixture = TestBed.createComponent(PakiSpinner);
    fixture.detectChanges();
    expect(fixture.nativeElement.getAttribute('role')).toBe('status');
    expect(fixture.nativeElement.textContent.trim()).toBe('Carregando');
  });

  it('fica decorativo sem rótulo', () => {
    const fixture = TestBed.createComponent(PakiSpinner);
    fixture.componentRef.setInput('label', '');
    fixture.detectChanges();
    expect(fixture.nativeElement.getAttribute('aria-hidden')).toBe('true');
    expect(fixture.nativeElement.hasAttribute('role')).toBe(false);
  });
});
