// Runs a block's engine inside its React page. The page renders the block's markup (prerendered, readable without
// JavaScript); once the libraries are in, the engine draws into it, and it stops when the reader leaves the page.
import { useEffect, useLayoutEffect, useRef } from 'react';
import { afterFonts, syncFrame } from './frame';
import { loadLibraries, type Library } from './libraries';
import { installBubble } from './kit/bubble';
import { foldPanels } from './kit/fold';
import { foldLegends } from './kit/legends';
import { createLife, type Life } from './lifecycle';

/** A block's drawing code: draws into `root`, registers with `life` anything that runs outside its elements. */
export type Engine = (root: HTMLElement, life: Life) => void;

interface Options {
  libraries: readonly Library[];
  /** The four blocks share the measured frame (header, cell, question card); the evidence map has its own layout. */
  frame: boolean;
}

/**
 * Puts the drawn markup back as rendered, around the nodes React owns: a child marked `data-react` (the question card,
 * with its fold arrow and its links) keeps its own node in its place, so React still drives it. Replacing those
 * nodes by copies would leave them lifeless (React's development double run does it when the engine has drawn
 * before the second run).
 */
function restore(drawn: HTMLElement, pristine: string) {
  const kept = [...drawn.querySelectorAll<HTMLElement>(':scope > [data-react]')];
  const fresh = document.createElement('template');
  fresh.innerHTML = pristine;
  const nodes = [...fresh.content.childNodes].map((n) =>
    n instanceof HTMLElement && n.hasAttribute('data-react') ? (kept.shift() ?? n) : n,
  );
  drawn.replaceChildren(...nodes);
}

/** The page's stylesheets still loading: on a move from one page to another, the new page's own arrive after it. */
const pendingSheets = () =>
  [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].filter((l) => !l.sheet);

/** Resolves once the page's stylesheets are in (at most 3 s, so a lost one never blocks the block). */
function stylesReady(): Promise<void> {
  const pending = pendingSheets();
  if (!pending.length) return Promise.resolve();
  const loaded = Promise.all(
    pending.map(
      (link) =>
        new Promise<void>((done) => {
          link.addEventListener('load', () => done(), { once: true });
          link.addEventListener('error', () => done(), { once: true });
        }),
    ),
  ).then(() => undefined);
  return Promise.race([loaded, new Promise<void>((done) => window.setTimeout(done, 3000))]);
}

/**
 * Full screen on every block (Stéphane, 28 Nov: "I want it for any section"): a button marked `data-fullscreen` puts the
 * whole page in full screen, as Block 1's does, and back; its words follow the state.
 */
function wireFullscreen(root: HTMLElement, life: Life) {
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-fullscreen]')];
  if (!buttons.length) return;
  const page = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => void };
  const sync = () => {
    const on = !!document.fullscreenElement;
    buttons.forEach((b) => {
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', on ? 'Leave full screen' : 'Full screen');
      b.dataset.tip = on ? 'Leave full screen' : 'Full screen';
    });
  };
  buttons.forEach((b) =>
    life.on(b, 'click', () => {
      if (document.fullscreenElement) void document.exitFullscreen?.();
      else if (page.requestFullscreen) void page.requestFullscreen().catch(() => undefined);
      else page.webkitRequestFullscreen?.();
    }),
  );
  life.on(document, 'fullscreenchange', sync);
  sync();
}

/** The element marked `data-drawn` holds the markup the engine writes into; the header around it stays React's. */
export function useEngine<T extends HTMLElement>(engine: Engine, { libraries, frame }: Options) {
  const ref = useRef<T>(null);
  // Coming from another page, the block's own stylesheet may still be loading: its markup waits hidden, before the
  // first paint, rather than showing unstyled (a question icon the width of the page, 28 Nov). A first visit has its
  // styles already and shows at once.
  useLayoutEffect(() => {
    const drawn = ref.current?.querySelector<HTMLElement>('[data-drawn]');
    if (drawn && pendingSheets().length) drawn.style.visibility = 'hidden';
  }, []);
  useEffect(() => {
    const root = ref.current;
    const drawn = root?.querySelector<HTMLElement>('[data-drawn]');
    if (!root || !drawn) return;
    const life = createLife();
    // The engine changes the markup and the root's classes; both come back as rendered when it stops, so a new run
    // (React's development double run, or a return to the page) starts from a clean page.
    const pristine = drawn.innerHTML;
    const classes = root.className;
    // Whether the engine drew: only then is there markup to put back.
    let ran = false;
    // the engine draws once its libraries and the page's stylesheets are in: it measures a styled page
    Promise.all([loadLibraries(libraries), stylesReady()]).then(
      () => {
        if (!life.alive) return;
        drawn.style.visibility = '';
        ran = true;
        installBubble(root, life);
        foldPanels(root, life);
        const sync = frame ? syncFrame(root, life) : undefined;
        engine(root, life);
        foldLegends(root, life);
        wireFullscreen(root, life);
        afterFonts(life, sync);
      },
      (error: unknown) => {
        if (!life.alive) return;
        drawn.style.visibility = '';
        root.dataset.failed = 'libraries';
        console.error(error);
      },
    );
    return () => {
      // A d3 transition still running (a zoom, a fade) would read the page after it is gone: stop them first.
      const d3 = (window as { d3?: { selectAll(nodes: Element[]): { interrupt(): void } } }).d3;
      d3?.selectAll([...root.querySelectorAll('*')]).interrupt();
      life.dispose();
      drawn.style.visibility = '';
      if (ran) restore(drawn, pristine);
      root.className = classes;
      delete root.dataset.failed;
    };
  }, [engine, libraries, frame]);
  return ref;
}
