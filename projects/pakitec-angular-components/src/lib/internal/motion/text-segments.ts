/** Forma de separar o texto animado. */
export type PakiTextSplit = 'letter' | 'word';

/** Palavra separada para animação. */
export interface PakiTextWord {
  /** Espaço que antecede a palavra. Fica fora das partes, para a linha quebrar nele. */
  space: string;
  /** Partes animadas: as letras da palavra, ou a palavra inteira. */
  parts: string[];
}

// O espaço sem quebra (U+00A0 e U+202F) continua dentro da palavra.
const BREAKABLE_SPACE = /([^\S\u00a0\u202f\ufeff]+)/;

/**
 * Separa um texto em palavras e partes. Uma letra é um grafema: acentos combinados e
 * emojis compostos não se separam. Chame só no navegador: a separação depende da
 * biblioteca de internacionalização, que pode diferir no servidor e quebrar a hidratação.
 *
 * @param text Texto a separar.
 * @param splitBy `letter` gera uma parte por grafema; `word`, uma parte por palavra.
 * @returns Palavras e o total de caracteres, ou `null` sem `Intl.Segmenter`.
 */
export function segmentText(
  text: string,
  splitBy: PakiTextSplit,
): { words: PakiTextWord[]; length: number } | null {
  if (typeof Intl.Segmenter !== 'function') return null;

  const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  const graphemes = (value: string) => Array.from(segmenter.segment(value), (item) => item.segment);

  // Com o grupo de captura, os índices ímpares do resultado são os espaços.
  const tokens = text.split(BREAKABLE_SPACE);
  const words: PakiTextWord[] = [];
  for (let index = 0; index < tokens.length; index += 2) {
    const word = tokens[index];
    if (!word) continue;
    words.push({
      space: tokens[index - 1] ?? '',
      parts: splitBy === 'letter' ? graphemes(word) : [word],
    });
  }
  return { words, length: graphemes(text).length };
}
