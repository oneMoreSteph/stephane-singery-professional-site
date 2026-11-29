// Block 3 of the cartography, Independence test (DEC-002): two suppliers' paths to Europe on a turning globe, and
// where they meet (diversification is not independence). The standalone page (BLOCK3.html) inside the site (DEC-087),
// with the project's visual rules.
import { pageOf } from '../blocks';
import { Header } from '../Header';
import { cartographyMeta } from '../meta';
import { DetailPanel, QuestionCard } from '../QuestionCard';
import { Icon } from '../kit/Icon';
import { useEngine } from '../useEngine';
import { mountIndependenceTest } from './engine';
import 'katex/dist/katex.min.css';
import '../cartography.css';
import './independence-test.css';
import { PURPOSE } from '../purpose';
import { FullScreenButton } from '../FullScreenButton';

const PAGE = pageOf('independence-test');
const LIBRARIES = ['d3', 'topojson'] as const;

export const meta = () => cartographyMeta(PAGE);

export default function CartographyIndependenceTest() {
  const root = useEngine<HTMLElement>(mountIndependenceTest, { libraries: LIBRARIES, frame: true });
  return (
    <main ref={root} className="carto carto--independence-test">
      <Header page={PAGE} />
      <div data-drawn>
        <div className="cell" aria-hidden="true"></div>
        <QuestionCard
          question="Two suppliers, one weak point?"
          keys={[
            'Two paths → Europe',
            <>
              <span style={{ color: '#f3a99c' }}>Red ring</span> = where they meet: one event cuts both
            </>,
            'Gold rings = distance from Europe',
          ]}
          concepts={['diversification', 'independence', 'layer', 'topShare']}
          purpose={PURPOSE['independence-test']}
        />
        <div className="hud seg ctrl" id="examples" role="group" aria-label="Example"></div>
        <div className="hud card verdict" id="verdict" aria-live="polite"></div>
        <div id="stage" className="vis">
          <canvas id="globe" aria-hidden="true"></canvas>
          <svg
            id="map"
            role="img"
            aria-label="A globe that turns: the paths of two suppliers from the mine to Europe, and where they meet. Drag to turn it."
          ></svg>
        </div>
        <div className="hud zoom" id="zoomctl" role="group" aria-label="Zoom">
          <button type="button" id="zin" aria-label="Zoom in" data-tip="Zoom in">
            <Icon name="plus" />
          </button>
          <button type="button" id="zout" aria-label="Zoom out" data-tip="Zoom out">
            <Icon name="minus" />
          </button>
          <button
            type="button"
            id="zfit"
            aria-label="Frame the example"
            data-tip="Frame the example"
            data-tip-note="Turn and zoom to the case’s sites"
          >
            <Icon name="fit" />
          </button>
          <button
            type="button"
            id="zeu"
            aria-label="Centre the globe on Europe"
            data-tip="Europe at the centre"
            data-tip-note="The whole globe, Europe in the middle · also Escape or a double click"
            style={{ width: 'auto', padding: '0 12px', font: '700 11px var(--mono)', letterSpacing: '.06em' }}
          >
            EU
          </button>
          {/* Full screen on every block (Stéphane, 28 Nov), wired once in useEngine. */}
          <FullScreenButton />
        </div>
        {/* The layers fold as the question card, folded at first (Stéphane, 28 Nov); the engine opens and folds them. */}
        <div className="hud card layers" id="layers">
          <div className="hd">
            <span
              className="carto-hd-title"
              data-tip="Layers where two paths can meet"
              data-tip-note="The six dimensions of the cartography, plus energy, workforce and disasters"
            >
              Where can the two paths meet? Tap a layer
            </span>
            {/* The status of each layer as a coloured dot, the word in its bubble (DEC-108). */}
            <span className="dots">
              <span data-tip="They meet here" data-tip-note="One event on this layer cuts both suppliers">
                <i className="dot meet"></i>Meet
              </span>
              <span data-tip="Apart here" data-tip-note="The two paths do not share this layer">
                <i className="dot apart"></i>Apart
              </span>
              <span data-tip="Not described" data-tip-note="The case does not say whether they share it">
                <i className="dot unknown"></i>Not described
              </span>
              <span className="own" data-tip="◆ Layer of the cartography">
                ◆ Cartography
              </span>
            </span>
            <button
              type="button"
              className="carto-card__toggle layers__toggle"
              aria-expanded="false"
              aria-controls="layers-fold"
              aria-label="Show the layers"
              data-tip="Show the layers"
              data-tip-note="The nine layers where two paths can meet: tap one to light it on the globe"
            >
              <span className="carto-card__chevron" aria-hidden="true" />
            </button>
          </div>
          <div className="layers__fold" id="layers-fold">
            <div>
              <div className="chips" id="chips"></div>
            </div>
          </div>
        </div>
        <div
          className="hud card data"
          id="data"
          role="button"
          tabIndex={0}
          aria-label="The Observatory's data"
        ></div>
        <DetailPanel />
      </div>
    </main>
  );
}
