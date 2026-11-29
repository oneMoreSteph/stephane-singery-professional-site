// Block 2 of the cartography, Value chains (DEC-002): who holds each step of the three chains the Observatory follows.
// The standalone page (BLOCK2.html) inside the site (DEC-087), with the project's visual rules.
import { pageOf } from '../blocks';
import { Header } from '../Header';
import { cartographyMeta } from '../meta';
import { DetailPanel, QuestionCard } from '../QuestionCard';
import { Icon } from '../kit/Icon';
import { useEngine } from '../useEngine';
import { mountValueChains } from './engine';
import 'katex/dist/katex.min.css';
import '../cartography.css';
import './value-chains.css';
import { PURPOSE } from '../purpose';
import { FullScreenButton } from '../FullScreenButton';

const PAGE = pageOf('value-chains');
const LIBRARIES = ['d3'] as const;

export const meta = () => cartographyMeta(PAGE);

export default function CartographyValueChains() {
  const root = useEngine<HTMLElement>(mountValueChains, { libraries: LIBRARIES, frame: true });
  return (
    <main ref={root} className="carto carto--value-chains">
      <Header page={PAGE} />
      <div data-drawn>
        <div className="cell" aria-hidden="true"></div>
        <svg
          id="chart"
          className="vis"
          role="img"
          aria-label="Value chains step by step: who supplies Europe at each step, or who produces in the world, with Europe's own figure per step"
        ></svg>
        <QuestionCard
          question="Who holds each step of the chain?"
          keys={[
            'Left → right: raw materials → system',
            'Band = one country’s share of Europe’s imports',
            'Label under a step = Europe’s coverage ratio',
          ]}
          concepts={['chain', 'stage', 'coverage', 'topShare']}
          purpose={PURPOSE['value-chains']}
        />
        <div className="hud ctrl">
          <div className="row2">
            <div className="seg" id="views" role="group" aria-label="View">
              <button
                type="button"
                data-v="supply"
                aria-pressed="true"
                data-tip="The three chains"
                data-tip-note="Who supplies Europe at each step of a chain"
              >
                The three chains
              </button>
              <button
                type="button"
                data-v="materials"
                aria-pressed="false"
                data-tip="Materials"
                data-tip-note="Who supplies Europe with each raw material"
              >
                Materials
              </button>
            </div>
            <div className="seg" id="chains" role="group" aria-label="Chain"></div>
            {/* The chains as a menu when their tabs do not fit on the line (the Observatory's pattern, DEC-102). */}
            <label className="carto-menu" data-tip="Chain" data-tip-note="Pick the value chain to read">
              <span className="carto-menu__label">Chain</span>
              <select id="chainMenu" aria-label="Chain"></select>
            </label>
            <span className="unit" role="group" aria-label="Unit">
              <button
                type="button"
                data-u="eur"
                aria-pressed="true"
                data-tip="Value (€)"
                data-tip-note="Shares by value: expensive goods weigh more"
              >
                € value
              </button>
              <button
                type="button"
                data-u="t"
                aria-pressed="false"
                data-tip="Tonnes"
                data-tip-note="Shares by weight: heavy goods weigh more"
              >
                Tonnes
              </button>
            </span>
          </div>
        </div>
        {/* The year player under the figure, as the Observatory's year bar (DEC-108). */}
        <div className="hud player tools" id="tools">
          <button
            type="button"
            id="play"
            aria-label="Play the years from 2015 to 2025"
            data-tip="Play"
            data-tip-note="The years from 2015 to 2025, one after the other"
          >
            <Icon name="play" />
          </button>
          <input
            type="range"
            id="year"
            min="2015"
            max="2025"
            step="1"
            defaultValue="2025"
            aria-label="Year"
            data-tip="Year"
            data-tip-note="Drag to read another year"
          />
          <b id="ylab">2025</b>
          {/* Full screen on every block (Stéphane, 28 Nov), wired once in useEngine. */}
          <FullScreenButton />
        </div>
        <div className="hud legend" id="legend"></div>
        <div className="tip" id="tip"></div>
        <DetailPanel />
      </div>
    </main>
  );
}
