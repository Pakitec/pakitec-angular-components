import { TestBed } from '@angular/core/testing';
import { PakiSwatchPicker } from './paki-swatch-picker';

describe('PakiSwatchPicker', () => {
  function create() {
    const fixture = TestBed.createComponent(PakiSwatchPicker);
    fixture.componentRef.setInput('legend', 'Cor');
    fixture.componentRef.setInput('options', [
      { value: 'indigo', label: 'Índigo', tone: 'primary' },
      { value: '#123456', label: 'Cor atual', color: '#123456' },
    ]);
    fixture.componentRef.setInput('value', '#123456');
    fixture.detectChanges();
    const radios = [...fixture.nativeElement.querySelectorAll('input')] as HTMLInputElement[];
    return { fixture, radios };
  }

  it('nomeia cada amostra pelo nome da cor e marca a atual', () => {
    const { radios } = create();
    expect(radios.map((radio) => radio.labels?.[0].textContent?.trim())).toEqual([
      'Índigo',
      'Cor atual',
    ]);
    expect(radios[1].checked).toBe(true);
    expect(radios[0].name).toBe(radios[1].name);
  });

  it('aplica a cor do tema ou a cor livre', () => {
    const [tone, custom] = create().fixture.nativeElement.querySelectorAll('.swatch');
    expect(tone.classList).toContain('swatch--primary');
    expect(custom.classList).toContain('swatch--custom');
    expect(custom.style.getPropertyValue('--paki-swatch')).toBe('#123456');
  });

  it('atualiza o valor ao escolher', () => {
    const { fixture, radios } = create();
    radios[0].click();
    expect(fixture.componentInstance.value()).toBe('indigo');
  });
});
