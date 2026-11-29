// The Full screen button of a block (Stéphane, 28 Nov: "I want it for any section"): useEngine wires every
// [data-fullscreen] button of the page, so its words follow the state.
import { Icon } from './kit/Icon';

export function FullScreenButton() {
  return (
    <button
      type="button"
      className="carto-full"
      data-fullscreen=""
      aria-label="Full screen"
      data-tip="Full screen"
      data-tip-note="The block fills the screen · Escape leaves it"
    >
      <Icon name="fullscreen" />
    </button>
  );
}
