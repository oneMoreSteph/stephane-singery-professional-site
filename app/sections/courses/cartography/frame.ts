// The frame shared by the four blocks: the figure's cell starts under the header, whatever its height. Measured
// again on resize and once the fonts are in, as on the standalone pages; the variables are set on <html>, where
// each block's stylesheet declares them.
import type { Life } from './lifecycle';

const VARS = ['--cell-top', '--card-bot', '--ctrl-bot'];

/**
 * Where the question card ends: while it folds or unfolds, the bottom it is easing to (`data-bottom`, set by the
 * card's arrow), so a figure lays out for its final room at once; otherwise its measured bottom.
 */
export function cardBottom(root: ParentNode): number {
  const card = root.querySelector<HTMLElement>('.hud.title');
  if (!card) return 0;
  return Number(card.dataset.bottom) || card.getBoundingClientRect().bottom;
}

/** Measures the header, the question card and the block's controls into CSS variables; returns the measure. */
export function syncFrame(root: HTMLElement, life: Life): () => void {
  const html = document.documentElement;
  const px = (n: number) => `${Math.round(n)}px`;
  const sync = () => {
    const head = root.querySelector('.top');
    const card = root.querySelector('.hud.title');
    // The detail panel opens under the block's own controls, so they stay in reach.
    const ctl = root.querySelector('.hud.ctrl, .hud.controls');
    // The figure starts under the title section as the Observatory's scorecards do (DEC-107): 12 px on a desktop,
    // 8 px on a tablet or a phone.
    if (head)
      html.style.setProperty(
        '--cell-top',
        px(head.getBoundingClientRect().bottom + (innerWidth <= 1023 ? 8 : 12)),
      );
    if (card) html.style.setProperty('--card-bot', px(cardBottom(root)));
    if (ctl) html.style.setProperty('--ctrl-bot', px(ctl.getBoundingClientRect().bottom));
  };
  sync();
  life.on(window, 'resize', sync);
  // the card's arrow announces its new bottom: the frame follows at once
  life.on(window, 'carto:reframe', sync);
  life.add(() => VARS.forEach((v) => html.style.removeProperty(v)));
  return sync;
}

/** Once the fonts are in, measure again: the header, the card and the figure follow their final size. When they were
 *  already in as the engine drew (any visit after the first page), the engine measured them: nothing to redo. */
export function afterFonts(life: Life, sync?: () => void) {
  if (document.fonts?.status === 'loaded') return;
  document.fonts?.ready.then(() => {
    if (!life.alive) return;
    sync?.();
    window.dispatchEvent(new Event('resize'));
  });
}
