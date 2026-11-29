// A change of the cockpit's layout as one smooth move (DEC-126, DEC-128): a view transition, the parts named for that
// time only (cockpit.css, "the cockpit's moves"). `full`: the chart card morphs to the whole screen and the top bar and
// the watches slide away; `fold`: each watch tile glides between its whole card and its one row, the chart card and the
// panel follow. Without view transitions, or with reduced motion, the layout simply changes.
import { flushSync } from 'react-dom';

/** How long a view transition may take to start before the layout changes without it, in ms. */
const GUARD = 600;

export function morph(change: () => void, kind: 'full' | 'fold') {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || typeof document.startViewTransition !== 'function') {
    change();
    return;
  }
  const root = document.documentElement;
  const classes = ['obs-morph', `obs-morph--${kind}`];
  root.classList.add(...classes);
  // The change runs once: in the transition, or directly if the transition has not started within GUARD (a page that
  // paints no frame, a busy browser), so the layout never waits.
  let done = false;
  const run = () => {
    if (done) return;
    done = true;
    flushSync(change);
  };
  const transition = document.startViewTransition(run);
  const guard = window.setTimeout(() => {
    if (done) return;
    transition.skipTransition();
    run();
  }, GUARD);
  // a skipped transition rejects `ready`: nothing to report, the layout has changed
  transition.ready.catch(() => undefined);
  void transition.finished.finally(() => {
    window.clearTimeout(guard);
    root.classList.remove(...classes);
  });
}
