// Zoom and pan for a scene, on any device: mouse wheel, drag, and two-finger pinch on a touch screen, plus animated
// moves to fit a region (the whole scene, or the element the reader selected). The scene is drawn in its own world
// units; the view is a translate + scale applied to it, in screen pixels.
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface View {
  k: number;
  x: number;
  y: number;
}

const MIN_K = 0.25;
const MAX_K = 6;
const clamp = (k: number) => Math.min(MAX_K, Math.max(MIN_K, k));
/** The smallest scale at which a figure's labels stay readable: about 11 px on screen, since labels grow by up to 1.25×
 *  when the figure is drawn smaller (0.64 × 1.25 = 0.8). A figure taller than the screen opens at this scale, at its
 *  top, and scrolls (DEC-063); Whole view still shows it entire. */
const READ_K = 0.64;
/** Above a whole chart: the chart opens at the top of its frame, its first row (the green "better for Europe" line)
 *  12 px under the frame's edge; the spare height goes below it (DEC-094). */
const TOP = 12;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function useZoom(
  ref: RefObject<SVGSVGElement | null>,
  world: Box,
  padding: { top: number; right: number; bottom: number },
) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [view, setView] = useState<View>({ k: 1, x: 0, y: 0 });
  const viewRef = useRef(view);
  const frame = useRef(0);
  /** The figure that scrolls with the wheel, when it opened taller than the screen; null = the wheel zooms. */
  const scrollBox = useRef<Box | null>(null);
  /** The same, for the page: true while the open figure scrolls (it shows a hint). */
  const [scrolls, setScrolls] = useState(false);
  /** The latest size and padding, for the gesture handlers between two renders. */
  const live = useRef({ size, padding });
  useEffect(() => {
    live.current = { size, padding };
  });

  /** Sets the view, and its copy read by the gesture handlers between two renders. */
  const apply = useCallback((next: View) => {
    viewRef.current = next;
    setView(next);
  }, []);

  // The drawing area follows the element's size.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height }),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  /** Moves the view smoothly to a target (or at once when motion is reduced). */
  const animateTo = useCallback(
    (target: View, duration = 700) => {
      cancelAnimationFrame(frame.current);
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const start = viewRef.current;
      if (reduced || duration === 0) {
        apply(target);
        return;
      }
      const t0 = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / duration);
        const e = ease(t);
        apply({
          k: start.k + (target.k - start.k) * e,
          x: start.x + (target.x - start.x) * e,
          y: start.y + (target.y - start.y) * e,
        });
        if (t < 1) frame.current = requestAnimationFrame(step);
      };
      frame.current = requestAnimationFrame(step);
    },
    [apply],
  );

  /** The view that fits a region of the world in the free part of the screen (the story card takes the rest). */
  const viewFor = useCallback(
    (box: Box, margin = 28, maxK = 2.4, atTop = false): View => {
      const freeW = Math.max(120, size.w - padding.right - 2 * margin);
      const freeH = Math.max(120, size.h - padding.top - padding.bottom - 2 * margin);
      const k = clamp(Math.min(maxK, freeW / box.w, freeH / box.h));
      return {
        k,
        x: margin + (freeW - box.w * k) / 2 - box.x * k,
        y: atTop ? padding.top + TOP - box.y * k : padding.top + margin + (freeH - box.h * k) / 2 - box.y * k,
      };
    },
    [size, padding.top, padding.right, padding.bottom],
  );

  /** Fits a region (the whole scene by default): instantly for the first view of a page, smoothly afterwards. `atTop`:
   *  a whole chart, at the top of its frame; a region the camera flies to stays centred. */
  const fit = useCallback(
    (box: Box = world, maxK?: number, instant = false, atTop = false) => {
      scrollBox.current = null;
      setScrolls(false);
      animateTo(viewFor(box, 28, maxK, atTop), instant ? 0 : 700);
    },
    [animateTo, viewFor, world],
  );

  /** Fits a whole figure if it stays readable; otherwise opens it at a readable scale, at its top, and lets the wheel
   *  scroll it (`scrolls`). */
  const fitReadable = useCallback(
    (box: Box, maxK = 2.4, instant = false) => {
      const margin = 28;
      const freeW = Math.max(120, size.w - padding.right - 2 * margin);
      const freeH = Math.max(120, size.h - padding.top - padding.bottom - 2 * margin);
      const whole = Math.min(maxK, freeW / box.w, freeH / box.h);
      const readable = Math.min(maxK, freeW / box.w, READ_K);
      if (whole >= readable) {
        fit(box, maxK, instant, true);
        return;
      }
      const k = clamp(readable);
      scrollBox.current = box;
      setScrolls(true);
      animateTo(
        { k, x: margin + (freeW - box.w * k) / 2 - box.x * k, y: padding.top + TOP - box.y * k },
        instant ? 0 : 700,
      );
    },
    [animateTo, fit, size, padding.top, padding.right, padding.bottom],
  );

  /** Zooms by a factor around a screen point (the centre of the free area by default). */
  const zoomBy = useCallback(
    (factor: number, at?: { x: number; y: number }) => {
      const v = viewRef.current;
      const p = at ?? { x: (size.w - padding.right) / 2, y: (padding.top + size.h - padding.bottom) / 2 };
      const k = clamp(v.k * factor);
      const next = { k, x: p.x - ((p.x - v.x) * k) / v.k, y: p.y - ((p.y - v.y) * k) / v.k };
      if (at) apply(next);
      else animateTo(next, 250);
    },
    [animateTo, apply, size, padding.top, padding.right, padding.bottom],
  );

  // Wheel, drag and pinch. A pointer that moves less than 5 px is a tap: the click reaches the element below.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const local = (e: { clientX: number; clientY: number }) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      cancelAnimationFrame(frame.current);
      // A tall figure scrolls with the wheel; ⌘ / Ctrl + wheel, or a pinch, zooms.
      const box = scrollBox.current;
      if (box && !e.ctrlKey && !e.metaKey) {
        const v = viewRef.current;
        const { size: s, padding: p } = live.current;
        const top = p.top + TOP - box.y * v.k;
        const bottom = Math.min(top, s.h - p.bottom - 28 - (box.y + box.h) * v.k);
        apply({ ...v, y: Math.min(top, Math.max(bottom, v.y - e.deltaY)) });
        return;
      }
      zoomBy(Math.exp(-e.deltaY * 0.0016), local(e));
    };
    const pointers = new Map<number, { x: number; y: number }>();
    let moved = false;
    let last: { mid: { x: number; y: number }; dist: number } | null = null;
    const gesture = () => {
      const pts = [...pointers.values()];
      const mid = pts.length === 1 ? pts[0] : { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      const dist = pts.length === 1 ? 0 : Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      return { mid, dist };
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      cancelAnimationFrame(frame.current);
      pointers.set(e.pointerId, local(e));
      moved = false;
      last = gesture();
    };
    const onMove = (e: PointerEvent) => {
      if (!pointers.has(e.pointerId) || !last) return;
      pointers.set(e.pointerId, local(e));
      const now = gesture();
      if (Math.hypot(now.mid.x - last.mid.x, now.mid.y - last.mid.y) > 0.5 || now.dist !== last.dist) {
        const v = viewRef.current;
        const factor = pointers.size === 2 && last.dist > 0 ? now.dist / last.dist : 1;
        const k = clamp(v.k * factor);
        const scaled = {
          x: now.mid.x - ((last.mid.x - v.x) * k) / v.k,
          y: now.mid.y - ((last.mid.y - v.y) * k) / v.k,
        };
        apply({ k, ...scaled });
      }
      if (Math.hypot(now.mid.x - last.mid.x, now.mid.y - last.mid.y) > 5 || pointers.size === 2) moved = true;
      last = now;
    };
    const onUp = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      last = pointers.size ? gesture() : null;
    };
    // A drag ends without selecting what is under the pointer.
    const onClick = (e: MouseEvent) => {
      if (moved) {
        e.stopPropagation();
        moved = false;
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    el.addEventListener('click', onClick, true);
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      el.removeEventListener('click', onClick, true);
    };
  }, [ref, zoomBy, apply]);

  return { view, size, fit, fitReadable, scrolls, zoomBy, animateTo, viewFor };
}
