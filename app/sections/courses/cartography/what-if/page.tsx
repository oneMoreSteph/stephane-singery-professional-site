// Block 5 of the cartography, What if (DEC-113, redesigned 26 Nov as a lineage, left to right): the cartography from
// the supplier states at the left to the strategic functions at the right, every element in the column where it falls
// in the flow. Pick any element and cut it: the shock runs to the right through the cartography's links, column by
// column, then the angles under the lineage read the impact by geography, function, chain and time. It traces
// dependencies; it never forecasts losses.
import { pageOf } from '../blocks';
import { Header } from '../Header';
import { cartographyMeta } from '../meta';
import { QuestionCard } from '../QuestionCard';
import { Icon } from '../kit/Icon';
import { useEngine } from '../useEngine';
import { mountLineage } from './lineage';
import '../cartography.css';
import './lineage.css';
import { PURPOSE } from '../purpose';

const PAGE = pageOf('what-if');
// The lineage draws in plain HTML and SVG: no drawing library to load.
const LIBRARIES = [] as const;

export const meta = () => cartographyMeta(PAGE);

export default function CartographyWhatIf() {
  const root = useEngine<HTMLElement>(mountLineage, { libraries: LIBRARIES, frame: true });
  return (
    <main ref={root} className="carto carto--what-if">
      <Header page={PAGE} />
      <div data-drawn>
        <div className="cell" aria-hidden="true"></div>
        <QuestionCard
          question="What if a link is missing?"
          keys={[
            'Pick an element, then Cut',
            'Red · orange · yellow = high · medium · low impact',
            '◆ = my systemic cartography',
          ]}
          concepts={['chain', 'stage', 'system', 'function', 'topShare']}
          purpose={PURPOSE['what-if']}
        />
        {/* The Cut bar, the block's control box: at the right of the question on a wide screen, so the lineage keeps
            the height of a 13-inch screen; above the lineage on a narrower one (lineage.js fills it). */}
        <div className="hud ctrl wi-bar" id="wi-bar"></div>
        <section
          className="wi-stage"
          id="wi-stage"
          aria-label="The lineage, from the supplier states at the left to the strategic functions at the right"
        >
          {/* The lineage in a frame that fits it whole, zoomable as Block 1's map (lineage.js). */}
          <div className="wi-view" id="wi-view">
            <div className="wi-pan" id="wi-pan">
              <div className="wi-lineage" id="lineage"></div>
            </div>
            <div className="zoom wi-zoom" role="group" aria-label="Zoom">
              <button
                type="button"
                data-zoom="in"
                aria-label="Zoom in"
                data-tip="Zoom in"
                data-tip-note="Or pinch, or Ctrl + scroll · drag to move"
              >
                <Icon name="plus" />
              </button>
              <button type="button" data-zoom="out" aria-label="Zoom out" data-tip="Zoom out">
                <Icon name="minus" />
              </button>
              <button
                type="button"
                data-zoom="fit"
                aria-label="Fit the whole lineage"
                data-tip="Whole lineage"
                data-tip-note="Back to the whole view · also Escape or a double click"
              >
                <Icon name="fit" />
              </button>
              <button type="button" data-zoom="full" aria-label="Full screen" data-tip="Full screen">
                <Icon name="fullscreen" />
              </button>
            </div>
          </div>
          <section className="wi-angles" id="wi-angles" aria-label="The impact by angle" hidden></section>
        </section>
        {/* The detail of a reached element, from the right, in the dashboard's look (lineage.js fills it). */}
        <aside
          className="wi-detail"
          id="wi-detail"
          aria-label="Detail of the element"
          aria-hidden="true"
          inert
        >
          <header className="wi-detail__head">
            <p className="wi-detail__k"></p>
            <button
              type="button"
              className="wi-detail__x"
              data-close=""
              aria-label="Close the detail"
              data-tip="Close the detail"
              data-tip-note="Escape closes it too"
            >
              <Icon name="close" />
            </button>
          </header>
          <div className="wi-detail__body"></div>
        </aside>
      </div>
    </main>
  );
}
