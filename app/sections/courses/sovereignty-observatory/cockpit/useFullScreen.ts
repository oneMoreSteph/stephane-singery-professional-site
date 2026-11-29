// Full screen (DEC-080): the chart takes the whole screen, the top bar and the watches step aside, and the side panel
// opens and closes on demand. The browser's own full screen is asked for when it is allowed; otherwise (an iPhone, a
// frame that forbids it) the cockpit simply covers the window. Leaving the browser's full screen (Escape) leaves ours.
//
// One smooth move (DEC-126, Stéphane: "sometime the transition is to rude, I want something visual and smooth"): the
// browser's screen changes first, then the layout follows as a view transition (cockpit.css, "full screen as one
// move"): the chart card morphs from its place to the whole screen, the top bar and the watches slide away, the panel
// glides to its new place. Leaving runs the same move back. Without view transitions, or with reduced motion, the
// layout simply changes.
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { morph } from './morph';

/** How long the browser may take to change its screen before the layout changes anyway, in ms. */
const SCREEN_WAIT = 1200;
export function useFullScreen(ref: RefObject<HTMLElement | null>) {
  const [full, setFull] = useState(false);
  /** The layout's state, read by the browser's events. */
  const isFull = useRef(false);
  /** Asked the browser for a change of screen: the layout waits for it, at most SCREEN_WAIT. */
  const waiting = useRef(0);

  const show = useCallback((on: boolean) => {
    window.clearTimeout(waiting.current);
    waiting.current = 0;
    if (isFull.current === on) return;
    isFull.current = on;
    morph(() => setFull(on), 'full');
  }, []);

  // The browser changed its screen: the layout follows. Leaving it (Escape, its own button) leaves ours.
  useEffect(() => {
    const sync = () => show(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      window.clearTimeout(waiting.current);
    };
  }, [show]);

  const enter = useCallback(() => {
    const el = ref.current;
    if (!el || !document.fullscreenEnabled || document.fullscreenElement) {
      show(true);
      return;
    }
    // The screen changes first; the layout follows on its event, or after a while if none comes.
    waiting.current = window.setTimeout(() => show(true), SCREEN_WAIT);
    el.requestFullscreen().catch(() => {
      // Refused: the cockpit covers the window instead.
      show(true);
    });
  }, [ref, show]);

  const leave = useCallback(() => {
    if (!document.fullscreenElement) {
      show(false);
      return;
    }
    waiting.current = window.setTimeout(() => show(false), SCREEN_WAIT);
    document.exitFullscreen().catch(() => {
      // Already left.
      show(false);
    });
  }, [show]);

  return { full, enter, leave, toggle: () => (isFull.current ? leave() : enter()) };
}
