// Captura `var(--nome)` e `var(--nome, reserva)`.
const VAR_PATTERN = /^var\(\s*(--[\w-]+)\s*(?:,\s*(.+))?\)$/;

/**
 * Resolve uma cor CSS para um valor que o canvas entende. Chame só no navegador,
 * com o elemento já no documento.
 *
 * @param value Cor escolhida pela aplicação, inclusive `var()`.
 * @param element Elemento que define o escopo das variáveis.
 * @param fallback Cor padrão do tema, usada quando `value` é inválida. Informe um `var()`
 * com reserva, para a aplicação sem o tema importado.
 * @returns Cor resolvida. Sem `CSS.supports`, retorna `fallback` sem resolver.
 */
export function resolveThemeColor(value: string, element: HTMLElement, fallback: string): string {
  return resolve(value, element) ?? resolve(fallback, element) ?? fallback;
}

/**
 * Avisa a troca de tema (`data-theme` na raiz do documento).
 *
 * @param document Documento observado.
 * @param onChange Chamada após a troca. Releia as cores nela.
 * @returns Função que desliga o observer. Sem `MutationObserver`, não faz nada.
 */
export function observeThemeChange(document: Document, onChange: () => void): () => void {
  const Observer = document.defaultView?.MutationObserver;
  if (!Observer) return () => {};
  const observer = new Observer(() => onChange());
  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}

function resolve(value: string, element: HTMLElement): string | null {
  const document = element.ownerDocument;
  const view = document.defaultView;
  if (!view?.CSS?.supports) return null;

  const expanded = expand(value.trim(), view.getComputedStyle(element), 0);
  if (!expanded || !view.CSS.supports('color', expanded)) return null;

  // Um elemento temporário faz o navegador calcular `color-mix()` e variáveis internas.
  const probe = document.createElement('span');
  probe.style.color = expanded;
  element.appendChild(probe);
  const computed = view.getComputedStyle(probe).color;
  probe.remove();
  return computed || expanded;
}

// `CSS.supports` aceita qualquer `var()`, então a variável precisa ser expandida antes.
function expand(value: string, style: CSSStyleDeclaration, depth: number): string | null {
  const match = VAR_PATTERN.exec(value);
  if (!match) return value || null;
  // O limite interrompe variáveis que apontam uma para a outra.
  if (depth > 5) return null;
  const next = style.getPropertyValue(match[1]).trim() || match[2]?.trim();
  return next ? expand(next, style, depth + 1) : null;
}
