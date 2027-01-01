import { clampNumber } from './input-limits';

describe('clampNumber', () => {
  const clamp = (value: unknown) => clampNumber(value, 500, 0, 3000);

  it('mantém o valor dentro do intervalo, inclusive 0 e texto numérico', () => {
    expect(clamp(0)).toBe(0);
    expect(clamp(1200)).toBe(1200);
    expect(clamp('300')).toBe(300);
  });

  it('usa o limite mais próximo fora do intervalo', () => {
    expect(clamp(-1)).toBe(0);
    expect(clamp(9999)).toBe(3000);
  });

  it('usa o padrão para valor vazio ou não finito', () => {
    for (const value of [undefined, null, '', '  ', 'abc', NaN, Infinity, true, {}]) {
      expect(clamp(value)).toBe(500);
    }
  });
});
