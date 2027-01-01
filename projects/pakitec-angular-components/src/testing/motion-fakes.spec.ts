import { installMotionFakes } from './motion-fakes';

// A suíte usa `isolate: false`: um fake que vaza quebraria outros testes.
describe('installMotionFakes', () => {
  it('restaura o ambiente original', () => {
    const snapshot = () => [
      globalThis.matchMedia,
      globalThis.IntersectionObserver,
      globalThis.ResizeObserver,
      globalThis.CSS,
      globalThis.requestAnimationFrame,
      globalThis.cancelAnimationFrame,
      Element.prototype.animate,
      Element.prototype.getAnimations,
      HTMLCanvasElement.prototype.getContext,
      Object.getOwnPropertyDescriptor(document, 'hidden'),
    ];
    // Presença conta: restaurar não pode deixar uma propriedade `undefined` para trás.
    const presence = () => [
      'matchMedia' in globalThis,
      'IntersectionObserver' in globalThis,
      'CSS' in globalThis,
      'animate' in Element.prototype,
      'getAnimations' in Element.prototype,
      Object.hasOwn(document, 'hidden'),
    ];
    const before = snapshot();
    const present = presence();

    installMotionFakes().restore();

    expect(snapshot()).toEqual(before);
    expect(presence()).toEqual(present);
  });
});
