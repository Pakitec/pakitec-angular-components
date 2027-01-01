/** Situação do elemento em relação à janela. */
export interface PakiInViewState {
  /** Atende ao gatilho: 20% do elemento, ou 20% da altura da janela, visível. */
  visible: boolean;
  /** Alguma parte do elemento está na tela. */
  intersecting: boolean;
}

const TRIGGER_FRACTION = 0.2;

/**
 * Observa a entrada do elemento na tela. Chame só no navegador.
 *
 * O `threshold` do `IntersectionObserver` mede apenas a fração do elemento. Um bloco
 * mais alto que a janela nunca atingiria 20% dele, por isso a função usa vários
 * limiares e compara alturas.
 *
 * @param element Elemento observado.
 * @param onChange Recebe a situação em cada notificação do navegador.
 * @returns Função que encerra a observação, ou `null` sem `IntersectionObserver`.
 * Com `null`, o chamador mantém o estado final.
 */
export function observeInView(
  element: Element,
  onChange: (state: PakiInViewState) => void,
): (() => void) | null {
  const view = element.ownerDocument.defaultView;
  if (!view?.IntersectionObserver) return null;

  // Passos finos no início cobrem elementos muitas vezes mais altos que a janela.
  const threshold = [
    ...Array.from({ length: 10 }, (_, index) => index / 1000),
    ...Array.from({ length: 100 }, (_, index) => (index + 1) / 100),
  ];
  const observer = new view.IntersectionObserver(
    (entries) => {
      // Só a última entrada representa a situação atual.
      const entry = entries.at(-1);
      if (!entry) return;
      const needed =
        TRIGGER_FRACTION *
        Math.min(entry.boundingClientRect.height, entry.rootBounds?.height ?? view.innerHeight);
      onChange({
        intersecting: entry.isIntersecting,
        // A folga de 0,5 px absorve o arredondamento de subpixel do navegador.
        visible: entry.isIntersecting && entry.intersectionRect.height >= needed - 0.5,
      });
    },
    { threshold },
  );
  observer.observe(element);
  return () => observer.disconnect();
}
