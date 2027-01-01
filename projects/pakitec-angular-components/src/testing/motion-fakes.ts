/**
 * Fakes dos recursos que o jsdom não tem. Fora da API pública e do build da biblioteca.
 *
 * A suíte usa `isolate: false`, então todo teste deve chamar `restore()` no `afterEach`.
 */

type Restore = () => void;

// No Vitest, `document.defaultView` e `globalThis` podem ser objetos diferentes.
function targets(): object[] {
  return [...new Set<object>([globalThis, document.defaultView ?? globalThis])];
}

/** Substitui uma propriedade e devolve a função que restaura o descritor original. */
function override(target: object, name: string, value: unknown): Restore {
  const original = Object.getOwnPropertyDescriptor(target, name);
  Object.defineProperty(target, name, { configurable: true, writable: true, value });
  return () => {
    if (original) Object.defineProperty(target, name, original);
    else Reflect.deleteProperty(target, name);
  };
}

function overrideGlobal(name: string, value: unknown): Restore {
  const restores = targets().map((target) => override(target, name, value));
  return () => restores.forEach((restore) => restore());
}

/**
 * Lista de media query controlável. Não estende `EventTarget`: com `isolate: false`,
 * classe e evento podem vir de ambientes jsdom diferentes, e o `dispatchEvent` falha.
 */
export class FakeMediaQueryList {
  matches = false;
  private readonly listeners = new Set<(event: MediaQueryListEvent) => void>();

  constructor(readonly media: string) {}

  /** Ouvintes `change` ativos, para conferir a limpeza. */
  get listenerCount(): number {
    return this.listeners.size;
  }

  addEventListener(_type: 'change', listener: (event: MediaQueryListEvent) => void): void {
    this.listeners.add(listener);
  }

  removeEventListener(_type: 'change', listener: (event: MediaQueryListEvent) => void): void {
    this.listeners.delete(listener);
  }

  set(matches: boolean): void {
    this.matches = matches;
    const event = { matches, media: this.media } as MediaQueryListEvent;
    this.listeners.forEach((listener) => listener(event));
  }
}

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
export const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';

/** Instala `matchMedia`. Toda query começa `false`, salvo as de `initial`. */
export function installFakeMatchMedia(initial: Record<string, boolean> = {}) {
  const lists = new Map<string, FakeMediaQueryList>();
  const list = (query: string) => {
    let found = lists.get(query);
    if (!found) {
      found = new FakeMediaQueryList(query);
      found.matches = initial[query] ?? false;
      lists.set(query, found);
    }
    return found;
  };
  return {
    list,
    set: (query: string, matches: boolean) => list(query).set(matches),
    restore: overrideGlobal('matchMedia', list),
  };
}

/** Geometria simulada de uma notificação de interseção, em px. */
export interface FakeIntersection {
  intersecting: boolean;
  /** Altura visível. Padrão: a altura do alvo, ou 0 fora da tela. */
  visibleHeight?: number;
  targetHeight?: number;
  viewportHeight?: number;
}

/** Instala `IntersectionObserver`. A notificação só ocorre quando o teste chama `trigger`. */
export function installFakeIntersectionObserver() {
  const instances: FakeIntersectionObserver[] = [];

  class FakeIntersectionObserver {
    readonly elements = new Set<Element>();

    constructor(
      readonly callback: IntersectionObserverCallback,
      readonly options?: IntersectionObserverInit,
    ) {
      instances.push(this);
    }
    observe(element: Element): void {
      this.elements.add(element);
    }
    unobserve(element: Element): void {
      this.elements.delete(element);
    }
    disconnect(): void {
      this.elements.clear();
    }
    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
  }

  return {
    instances,
    /** Quantidade de observers que ainda observam algum elemento. */
    activeCount: () => instances.filter((observer) => observer.elements.size > 0).length,
    trigger(element: Element, state: FakeIntersection): void {
      const targetHeight = state.targetHeight ?? 100;
      const visibleHeight = state.visibleHeight ?? (state.intersecting ? targetHeight : 0);
      const entry = {
        target: element,
        isIntersecting: state.intersecting,
        intersectionRatio: targetHeight ? visibleHeight / targetHeight : 0,
        boundingClientRect: { height: targetHeight },
        intersectionRect: { height: visibleHeight },
        rootBounds: { height: state.viewportHeight ?? 800 },
      } as unknown as IntersectionObserverEntry;
      for (const observer of instances) {
        if (observer.elements.has(element)) {
          observer.callback([entry], observer as unknown as IntersectionObserver);
        }
      }
    },
    restore: overrideGlobal('IntersectionObserver', FakeIntersectionObserver),
  };
}

/** Instala `ResizeObserver`. */
export function installFakeResizeObserver() {
  const instances: FakeResizeObserver[] = [];

  class FakeResizeObserver {
    readonly elements = new Set<Element>();

    constructor(readonly callback: ResizeObserverCallback) {
      instances.push(this);
    }
    observe(element: Element): void {
      this.elements.add(element);
    }
    unobserve(element: Element): void {
      this.elements.delete(element);
    }
    disconnect(): void {
      this.elements.clear();
    }
  }

  return {
    instances,
    activeCount: () => instances.filter((observer) => observer.elements.size > 0).length,
    trigger(element: Element, width = 100, height = 100): void {
      const entry = { target: element, contentRect: { width, height } } as ResizeObserverEntry;
      for (const observer of instances) {
        if (observer.elements.has(element)) {
          observer.callback([entry], observer as unknown as ResizeObserver);
        }
      }
    },
    restore: overrideGlobal('ResizeObserver', FakeResizeObserver),
  };
}

/** Animação da WAAPI (Web Animations API) que só registra o estado. */
export class FakeAnimation {
  playState: AnimationPlayState = 'running';
  currentTime = 0;
  onfinish: (() => void) | null = null;
  oncancel: (() => void) | null = null;
  readonly finished: Promise<FakeAnimation>;
  private resolve!: (animation: FakeAnimation) => void;
  private reject!: (reason: Error) => void;

  constructor(
    readonly element: Element,
    readonly keyframes: Keyframe[] | PropertyIndexedKeyframes | null,
    readonly options?: number | KeyframeAnimationOptions,
  ) {
    this.finished = new Promise((resolve, reject) => {
      this.resolve = resolve;
      this.reject = reject;
    });
    // Evita rejeição não tratada quando o teste não lê `finished`.
    this.finished.catch(() => {});
  }
  pause(): void {
    this.playState = 'paused';
  }
  play(): void {
    this.playState = 'running';
  }
  finish(): void {
    this.playState = 'finished';
    this.onfinish?.();
    this.resolve(this);
  }
  cancel(): void {
    this.playState = 'idle';
    this.oncancel?.();
    this.reject(new Error('AbortError'));
  }
}

/** Instala `Element.animate` e `getAnimations`. */
export function installFakeAnimate() {
  const animations: FakeAnimation[] = [];
  const restores = [
    override(
      Element.prototype,
      'animate',
      function (
        this: Element,
        keyframes: Keyframe[] | PropertyIndexedKeyframes | null,
        options?: number | KeyframeAnimationOptions,
      ) {
        const animation = new FakeAnimation(this, keyframes, options);
        animations.push(animation);
        return animation;
      },
    ),
    override(Element.prototype, 'getAnimations', function (this: Element) {
      return animations.filter((item) => item.element === this && item.playState !== 'idle');
    }),
  ];
  return { animations, restore: () => restores.forEach((restore) => restore()) };
}

/** Instala um contexto 2D com métodos espiados. */
export function installFakeCanvas() {
  const context = {
    arc: vi.fn(),
    beginPath: vi.fn(),
    clearRect: vi.fn(),
    closePath: vi.fn(),
    fill: vi.fn(),
    moveTo: vi.fn(),
    setTransform: vi.fn(),
    fillStyle: '',
    globalAlpha: 1,
  };
  return {
    context,
    restore: override(HTMLCanvasElement.prototype, 'getContext', (kind: string) =>
      kind === '2d' ? context : null,
    ),
  };
}

/** Instala `CSS.supports`. Por padrão, tudo tem suporte, exceto valores com `invalid`. */
export function installFakeCssSupports(
  supports: (...args: string[]) => boolean = (...args) =>
    !args.some((arg) => arg.includes('invalid')),
) {
  return { restore: overrideGlobal('CSS', { supports }) };
}

/**
 * Controla `requestAnimationFrame`: o quadro só ocorre quando o teste chama `step`.
 *
 * O agendador zoneless do Angular também pede quadros. Depois de criar o componente,
 * aguarde `fixture.whenStable()` antes de contar os quadros pendentes.
 */
export function installFakeFrames() {
  const pending = new Map<number, FrameRequestCallback>();
  let next = 0;
  const request = vi.fn((callback: FrameRequestCallback) => {
    pending.set(++next, callback);
    return next;
  });
  const cancel = vi.fn((handle: number) => {
    pending.delete(handle);
  });
  const restores = [
    overrideGlobal('requestAnimationFrame', request),
    overrideGlobal('cancelAnimationFrame', cancel),
  ];
  return {
    request,
    cancel,
    pendingCount: () => pending.size,
    step(timestamp: number): void {
      const callbacks = [...pending.values()];
      pending.clear();
      callbacks.forEach((callback) => callback(timestamp));
    },
    restore: () => restores.forEach((restore) => restore()),
  };
}

/** Simula a aba oculta ou visível e dispara `visibilitychange`. */
export function installFakeVisibility() {
  let hidden = false;
  const original = Object.getOwnPropertyDescriptor(document, 'hidden');
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
  return {
    set(value: boolean): void {
      hidden = value;
      document.dispatchEvent(new Event('visibilitychange'));
    },
    restore(): void {
      if (original) Object.defineProperty(document, 'hidden', original);
      else Reflect.deleteProperty(document, 'hidden');
    },
  };
}

/** Instala todos os fakes. Padrão: movimento permitido e ponteiro fino. */
export function installMotionFakes(media: Record<string, boolean> = {}) {
  const fakes = {
    media: installFakeMatchMedia({ [FINE_POINTER_QUERY]: true, ...media }),
    intersection: installFakeIntersectionObserver(),
    resize: installFakeResizeObserver(),
    animate: installFakeAnimate(),
    canvas: installFakeCanvas(),
    css: installFakeCssSupports(),
    frames: installFakeFrames(),
    visibility: installFakeVisibility(),
  };
  return {
    ...fakes,
    restore: () => Object.values(fakes).forEach((fake) => fake.restore()),
  };
}
