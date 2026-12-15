// Spec helpers (not published). jsdom has no WebGL, frames or observers: stand-ins a spec can drive.
import { vi } from 'vitest';

export function fakeWebGl({ linked = true } = {}) {
  const calls: string[] = [];
  const uniforms: Record<string, number[]> = {};
  const gl = new Proxy({} as Record<string, unknown>, {
    get: (target, name: string) => {
      if (name in target) return target[name];
      if (/^[A-Z_]+$/.test(name)) return name;
      return (target[name] = (...args: unknown[]) => {
        calls.push(name);
        if (name === 'getProgramParameter') return linked;
        if (name === 'getUniformLocation') return args[1];
        if (name.endsWith('fv')) uniforms[args[0] as string] = args[1] as number[];
        if (name === 'getExtension') return { loseContext: () => calls.push('loseContext') };
        return {};
      });
    },
  });
  return { gl, calls, uniforms };
}

/** Stubs frames, observers, media queries and tab visibility. Call `restore` after each test. */
export function fakeBrowser(doc: Document) {
  const win = doc.defaultView! as unknown as Record<string, unknown>;
  const saved: [string, PropertyDescriptor | undefined][] = [];
  const stub = (name: string, value: unknown) => {
    saved.push([name, Object.getOwnPropertyDescriptor(win, name)]);
    Object.defineProperty(win, name, { configurable: true, writable: true, value });
  };
  const frames = new Map<number, FrameRequestCallback>();
  let frameId = 0;
  let see = (_: boolean) => {};
  let resize = () => {};
  const state = { reduced: false, hidden: false };

  stub('requestAnimationFrame', (f: FrameRequestCallback) => (frames.set(++frameId, f), frameId));
  stub('cancelAnimationFrame', (id: number) => frames.delete(id));
  stub('devicePixelRatio', 3);
  stub('matchMedia', () => ({
    get matches() {
      return state.reduced;
    },
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  stub(
    'IntersectionObserver',
    class {
      constructor(cb: (e: { isIntersecting: boolean }[]) => void) {
        see = (visible) => cb([{ isIntersecting: visible }]);
      }
      observe() {}
      disconnect() {}
    },
  );
  stub(
    'ResizeObserver',
    class {
      constructor(cb: () => void) {
        resize = cb;
      }
      observe() {}
      disconnect() {}
    },
  );
  const hidden = vi.spyOn(doc, 'hidden', 'get').mockImplementation(() => state.hidden);

  return {
    state,
    see: (visible: boolean) => see(visible),
    resize: () => resize(),
    /** Runs the queued frames once. */
    step: (now = 1000) => {
      const run = [...frames.values()];
      frames.clear();
      run.forEach((f) => f(now));
    },
    queued: () => frames.size,
    restore: () => {
      hidden.mockRestore();
      for (const [name, d] of saved.reverse()) d ? Object.defineProperty(win, name, d) : delete win[name];
    },
  };
}
