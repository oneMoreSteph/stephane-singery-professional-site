// What a block's engine leaves running outside its own elements: window and document listeners, timers, animation
// frames, simulations. The engine registers each of them here, so leaving the page stops them all at once.

export interface Life {
  /** False once the reader has left the page: late callbacks (a fetch, a font load) check it and stop. */
  readonly alive: boolean;
  on(
    target: EventTarget,
    type: string,
    listener: EventListener,
    options?: AddEventListenerOptions | boolean,
  ): void;
  later(run: () => void, ms?: number): number;
  every(run: () => void, ms: number): number;
  frame(run: FrameRequestCallback): number;
  /** Anything else to stop on leaving (a d3 force simulation, for example). */
  add(stop: () => void): void;
  dispose(): void;
}

export function createLife(): Life {
  const stops: (() => void)[] = [];
  // Pending one-shot timers and frames, forgotten once they run, so a 60-frames-a-second loop holds one id, not all.
  const timeouts = new Set<number>();
  const frames = new Set<number>();
  const intervals = new Set<number>();
  let alive = true;
  return {
    get alive() {
      return alive;
    },
    on(target, type, listener, options) {
      target.addEventListener(type, listener, options);
      stops.push(() => target.removeEventListener(type, listener, options));
    },
    later(run, ms) {
      const id = window.setTimeout(() => {
        timeouts.delete(id);
        run();
      }, ms);
      timeouts.add(id);
      return id;
    },
    every(run, ms) {
      const id = window.setInterval(run, ms);
      intervals.add(id);
      return id;
    },
    frame(run) {
      // A loop that asks for its next frame after leaving gets none.
      if (!alive) return 0;
      const id = window.requestAnimationFrame((now) => {
        frames.delete(id);
        run(now);
      });
      frames.add(id);
      return id;
    },
    add(stop) {
      stops.push(stop);
    },
    dispose() {
      alive = false;
      timeouts.forEach((id) => window.clearTimeout(id));
      intervals.forEach((id) => window.clearInterval(id));
      frames.forEach((id) => window.cancelAnimationFrame(id));
      stops.splice(0).forEach((stop) => stop());
    },
  };
}
