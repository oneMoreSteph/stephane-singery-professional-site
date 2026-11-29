// Full screen (DEC-080): the chart takes the whole screen, the top bar and the watches step aside, and the side panel
// opens and closes on demand. The browser's own full screen is asked for when it is allowed; otherwise (an iPhone, a
// frame that forbids it) the cockpit simply covers the window. Leaving the browser's full screen (Escape) leaves ours.
import { useCallback, useEffect, useState, type RefObject } from 'react';

export function useFullScreen(ref: RefObject<HTMLElement | null>) {
  const [full, setFull] = useState(false);

  // The browser left its full screen (Escape, its own button): the cockpit follows.
  useEffect(() => {
    const sync = () => {
      if (!document.fullscreenElement) setFull(false);
    };
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  const enter = useCallback(() => {
    setFull(true);
    const el = ref.current;
    if (el && document.fullscreenEnabled && !document.fullscreenElement)
      el.requestFullscreen().catch(() => {
        // Refused: the cockpit covers the window instead.
      });
  }, [ref]);

  const leave = useCallback(() => {
    setFull(false);
    if (document.fullscreenElement)
      document.exitFullscreen().catch(() => {
        // Already left.
      });
  }, []);

  return { full, enter, leave, toggle: () => (full ? leave() : enter()) };
}
