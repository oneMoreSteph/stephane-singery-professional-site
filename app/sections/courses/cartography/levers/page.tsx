// Block 4 of the cartography, Levers (DEC-002): how far each of the five levers of resilience is from its EU target.
// The standalone page (BLOCK4.html) inside the site (DEC-087), with the project's visual rules.
import { pageOf } from '../blocks';
import { Header } from '../Header';
import { cartographyMeta } from '../meta';
import { DetailPanel, QuestionCard } from '../QuestionCard';
import { useEngine } from '../useEngine';
import { mountLevers } from './engine';
import 'katex/dist/katex.min.css';
import '../cartography.css';
import './levers.css';
import { PURPOSE } from '../purpose';
import { FullScreenButton } from '../FullScreenButton';

const PAGE = pageOf('levers');
// The scorecard is plain HTML and SVG: no drawing library to load.
const LIBRARIES = [] as const;

export const meta = () => cartographyMeta(PAGE);

export default function CartographyLevers() {
  const root = useEngine<HTMLElement>(mountLevers, { libraries: LIBRARIES, frame: true });
  return (
    <main ref={root} className="carto carto--levers">
      <Header page={PAGE} />
      <div data-drawn>
        <div className="cell" aria-hidden="true"></div>
        {/* Option A (28 Nov): the scorecard, in HTML; the engine writes it. */}
        <section
          className="lv-board"
          id="lvBoard"
          aria-label="The levers of resilience: each indicator, its target and its verdict"
        ></section>
        <QuestionCard
          question="Is Europe getting closer to its own targets?"
          keys={[
            'One row per indicator, under its lever',
            'Gold = the EU target',
            'Ring = first year · dot = today',
          ]}
          concepts={['lever', 'target', 'coverage', 'topShare']}
          purpose={PURPOSE['levers']}
        />
        <div className="hud seg ctrl" role="group" aria-label="Layers">
          <button
            type="button"
            id="ownTog"
            aria-pressed="false"
            data-tip="◆ Cartography only"
            data-tip-note="Hide the EU tools: show the five levers of the cartography alone"
          >
            ◆ Cartography only
          </button>
          {/* Full screen on every block (Stéphane, 28 Nov), wired once in useEngine. */}
          <FullScreenButton />
        </div>
        <DetailPanel />
      </div>
    </main>
  );
}
