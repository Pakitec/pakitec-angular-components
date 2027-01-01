/**
 * Aplica padrão e limites a uma entrada numérica.
 *
 * @param value Valor recebido. Atributo sem binding chega como texto.
 * @param fallback Padrão, usado para valor vazio ou não finito.
 * @param min Menor valor aceito.
 * @param max Maior valor aceito.
 * @returns Número dentro do intervalo. Fora dele, o limite mais próximo.
 */
export function clampNumber(value: unknown, fallback: number, min: number, max: number): number {
  const empty = typeof value === 'string' ? value.trim() === '' : typeof value !== 'number';
  const number = empty ? NaN : Number(value);
  return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
}
