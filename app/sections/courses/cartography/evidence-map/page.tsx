// The cartography's evidence map: the whole cartography in one scene, then one zoom per block, each element with the
// EU texts that confirm, add to or differ from it: the standalone page (EVIDENCE_MAP.html) inside the site (DEC-087),
// with the project's visual rules; the crumb gains the way back to the site and to the blocks.
import { pageOf } from '../blocks';
import { Header } from '../Header';
import { Icon } from '../kit/Icon';
import { cartographyMeta } from '../meta';
import { useEngine } from '../useEngine';
import { mountEvidenceMap } from './engine';
import '../cartography.css';
import './evidence-map.css';
import { FullScreenButton } from '../FullScreenButton';

const PAGE = pageOf('evidence-map');
// The evidence map draws its scenes as SVG markup; it needs no library.
const LIBRARIES = [] as const;

export const meta = () => cartographyMeta(PAGE);

/** One entry of the legend: its mark, its name, and what it means in the bubble. */
function LegendItem({ kind, name, note }: { kind: string; name: string; note: string }) {
  return (
    <span className={`lg-${kind}`} data-tip={name} data-tip-note={note}>
      <i></i>
      {name}
    </span>
  );
}

export default function CartographyEvidenceMap() {
  const root = useEngine<HTMLDivElement>(mountEvidenceMap, { libraries: LIBRARIES, frame: false });
  return (
    <div ref={root} className="carto carto--evidence-map">
      {/* The title section, the blocks' own (DEC-107), outside the part the engine draws. */}
      <div className="page">
        <Header
          page={PAGE}
          title="Systemic cartography of Europe's technology dependencies and resilience"
          subClass="lead"
          sub={
            <>
              The cartography of Europe's technology dependencies, made more reliable with EU texts:{' '}
              <span className="b">blue</span> where they confirm or add, <span className="r">red</span> where
              they diverge, <span className="g">gold</span> for the cartography’s positions.
            </>
          }
        />
      </div>
      <div className="page" data-drawn>
        <nav className="tabs" role="tablist" aria-label="Steps" id="tabs"></nav>
        <main className="case">
          <div className="scene-wrap">
            <div className="case-scene">
              <div className="scene-camera" id="camera"></div>
            </div>
            <div className="ctl">
              <div className="btns">
                <button
                  id="play"
                  type="button"
                  aria-label="Pause the highlight tour"
                  data-tip="Highlight tour"
                  data-tip-note="One element lit every 2 s · pause or play"
                >
                  <Icon name="pause" />
                </button>
                <button
                  id="reset"
                  type="button"
                  aria-label="Restart the highlight tour"
                  data-tip="Restart the tour"
                  data-tip-note="From the first element of the step"
                >
                  <Icon name="reset" />
                </button>
                {/* Full screen on every block (Stéphane, 28 Nov), wired once in useEngine. */}
                <FullScreenButton />
              </div>
              <span className="hint">Click any element to inspect it</span>
              <div className="legend">
                <LegendItem kind="mine" name="Systemic cartography" note="An element of the cartography" />
                <LegendItem kind="eu" name="EU confirms" note="An EU text backs the element" />
                <LegendItem
                  kind="add"
                  name="EU adds"
                  note="An element named by an EU text, outside the cartography’s lists"
                />
                <LegendItem kind="div" name="Divergence" note="Where an EU text differs, said explicitly" />
                <LegendItem
                  kind="pos"
                  name="Cartography position"
                  note="The position the cartography takes on a divergence"
                />
              </div>
            </div>
          </div>
          <aside className="story" id="story" aria-live="polite"></aside>
        </main>
        <footer className="sources">
          <h2>EU texts behind the blue badges · opened and checked 20–21 Nov 2026</h2>
          <ol id="srcs"></ol>
          <p>The cartography is Stéphane Singery’s.</p>
          <p>The link from systems to functions was validated on 21 Nov 2026.</p>
          <p>The reading of each EU text is the Observatory’s.</p>
        </footer>
      </div>
    </div>
  );
}
