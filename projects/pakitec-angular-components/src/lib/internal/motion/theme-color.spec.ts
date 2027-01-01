import { installFakeCssSupports } from '../../../testing/motion-fakes';
import { observeThemeChange, resolveThemeColor } from './theme-color';

describe('cores do tema', () => {
  let css: ReturnType<typeof installFakeCssSupports> | undefined;
  let element: HTMLElement;

  beforeEach(() => {
    element = document.createElement('div');
    element.style.setProperty('--color-accent', 'rgb(79, 70, 229)');
    element.style.setProperty('--alias', 'var(--color-accent)');
    document.body.appendChild(element);
  });
  afterEach(() => {
    element.remove();
    css?.restore();
    css = undefined;
  });

  const resolve = (value: string) => resolveThemeColor(value, element, 'rgb(1, 2, 3)');

  it('usa a cor padrão sem CSS.supports', () => {
    expect(resolve('rgb(9, 9, 9)')).toBe('rgb(1, 2, 3)');
  });

  it('resolve cor literal, variável, variável encadeada e reserva', () => {
    css = installFakeCssSupports();

    expect(resolve('rgb(9, 9, 9)')).toBe('rgb(9, 9, 9)');
    expect(resolve('var(--color-accent)')).toBe('rgb(79, 70, 229)');
    expect(resolve('var(--alias)')).toBe('rgb(79, 70, 229)');
    expect(resolve('var(--ausente, rgb(4, 5, 6))')).toBe('rgb(4, 5, 6)');
    expect(element.children.length).toBe(0);
  });

  it('usa a cor padrão para cor inválida, vazia ou variável ausente', () => {
    css = installFakeCssSupports();

    expect(resolve('invalid')).toBe('rgb(1, 2, 3)');
    expect(resolve('  ')).toBe('rgb(1, 2, 3)');
    expect(resolve('var(--ausente)')).toBe('rgb(1, 2, 3)');
  });

  it('interrompe variáveis circulares', () => {
    css = installFakeCssSupports();
    element.style.setProperty('--a', 'var(--b)');
    element.style.setProperty('--b', 'var(--a)');

    expect(resolve('var(--a)')).toBe('rgb(1, 2, 3)');
  });

  it('avisa a troca de tema até desligar', async () => {
    const onChange = vi.fn();
    const stop = observeThemeChange(document, onChange);

    document.documentElement.setAttribute('data-theme', 'dark');
    await Promise.resolve();
    expect(onChange).toHaveBeenCalledTimes(1);

    stop();
    document.documentElement.removeAttribute('data-theme');
    await Promise.resolve();
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
