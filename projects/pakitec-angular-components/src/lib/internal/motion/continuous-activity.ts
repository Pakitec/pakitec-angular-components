/**
 * Informa quando uma animação contínua pode processar quadros: elemento na tela e
 * aba visível. Chame só no navegador.
 *
 * @param element Elemento animado.
 * @param onChange Recebe `true` para retomar e `false` para pausar. Só notifica mudanças;
 * antes da primeira notificação, o item está parado.
 * @returns Função que remove o observer e o ouvinte, ou `null` sem `IntersectionObserver`.
 * Com `null`, o chamador mantém a versão estática.
 */
export function observeActivity(
  element: Element,
  onChange: (active: boolean) => void,
): (() => void) | null {
  const document = element.ownerDocument;
  const view = document.defaultView;
  if (!view?.IntersectionObserver) return null;

  let onScreen = false;
  let active = false;
  const update = () => {
    const next = onScreen && !document.hidden;
    if (next === active) return;
    active = next;
    onChange(active);
  };

  const observer = new view.IntersectionObserver((entries) => {
    const entry = entries.at(-1);
    if (!entry) return;
    onScreen = entry.isIntersecting;
    update();
  });
  observer.observe(element);
  document.addEventListener('visibilitychange', update);

  return () => {
    observer.disconnect();
    document.removeEventListener('visibilitychange', update);
  };
}
