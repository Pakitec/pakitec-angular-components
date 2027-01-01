import { segmentText } from './text-segments';

describe('segmentText', () => {
  it('separa por letra, mantendo as palavras agrupadas', () => {
    expect(segmentText('Oi, mundo', 'letter')).toEqual({
      words: [
        { space: '', parts: ['O', 'i', ','] },
        { space: ' ', parts: ['m', 'u', 'n', 'd', 'o'] },
      ],
      length: 9,
    });
  });

  it('separa por palavra', () => {
    expect(segmentText(' um  dois ', 'word')!.words).toEqual([
      { space: ' ', parts: ['um'] },
      { space: '  ', parts: ['dois'] },
    ]);
  });

  it('não separa acentos combinados nem emojis compostos', () => {
    const result = segmentText('e\u0301👨‍👩‍👧🇧🇷', 'letter')!;

    expect(result.words[0].parts).toEqual(['e\u0301', '👨‍👩‍👧', '🇧🇷']);
    expect(result.length).toBe(3);
  });

  it('mantém o espaço sem quebra dentro da palavra', () => {
    expect(segmentText('R$\u00a010', 'word')!.words).toHaveLength(1);
  });

  it('não gera palavras para texto vazio ou só com espaços', () => {
    expect(segmentText('', 'letter')!.words).toEqual([]);
    expect(segmentText('   ', 'word')!.words).toEqual([]);
  });

  it('retorna null sem Intl.Segmenter', () => {
    const original = Object.getOwnPropertyDescriptor(Intl, 'Segmenter')!;
    Object.defineProperty(Intl, 'Segmenter', { configurable: true, value: undefined });
    try {
      expect(segmentText('texto', 'word')).toBeNull();
    } finally {
      Object.defineProperty(Intl, 'Segmenter', original);
    }
  });
});
