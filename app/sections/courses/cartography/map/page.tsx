// Block 1 of the cartography, The map (DEC-002): the needs, systems and functions Europe's sovereignty rests on, as a
// live graph: the standalone page (GRAPH.html) inside the site (DEC-087), with the project's visual rules.
import { pageOf } from '../blocks';
import { Header } from '../Header';
import { cartographyMeta } from '../meta';
import { DetailPanel, QuestionCard } from '../QuestionCard';
import { Icon } from '../kit/Icon';
import { useEngine } from '../useEngine';
import { mountMap } from './engine';
import '../cartography.css';
import './map.css';
import { PURPOSE } from '../purpose';

const PAGE = pageOf('map');
const LIBRARIES = ['d3'] as const;

export const meta = () => cartographyMeta(PAGE);

export default function CartographyMap() {
  const root = useEngine<HTMLElement>(mountMap, { libraries: LIBRARIES, frame: true });
  return (
    <main ref={root} className="carto carto--map">
      <Header page={PAGE} />
      <div data-drawn>
        <div className="cell" aria-hidden="true"></div>
        <svg
          id="graph"
          className="vis"
          role="img"
          aria-label="Graph of the cartography: technology needs, critical systems, strategic functions and the EU texts that back them"
        ></svg>
        <QuestionCard
          question="What does Europe’s sovereignty depend on?"
          keys={[
            'Outer ring → centre: needs → systems → functions → sovereignty',
            <>
              <span style={{ color: 'var(--fin)' }}>◆</span> from the cartography
            </>,
            'Tap a circle or a line',
          ]}
          concepts={['need', 'system', 'function', 'sovereignty']}
          purpose={PURPOSE['map']}
        />
        <div className="hud controls">
          <div className="seg" role="group" aria-label="View">
            <button
              type="button"
              data-view="orbit"
              aria-pressed="true"
              data-tip="Rings"
              data-tip-note="The whole system: needs outside, functions inside, sovereignty at the centre"
            >
              Rings
            </button>
            <button
              type="button"
              data-view="funnel"
              aria-pressed="false"
              data-tip="Flow"
              data-tip-note="Needs → systems → functions, left to right"
            >
              Flow
            </button>
            <button
              type="button"
              data-view="tables"
              aria-pressed="false"
              data-tip="Tables"
              data-tip-note="The cartography’s two mapping tables, the ground truth of the graph"
            >
              Tables
            </button>
          </div>
          <div className="hbtns">
            <button
              type="button"
              className="chip fbtn"
              id="howbtn"
              data-tip="How to read the map"
              data-tip-note="What the rings, colours and lines mean"
            >
              <Icon name="question" />
              How to read
            </button>
            <button
              type="button"
              className="chip fbtn"
              id="fbtn"
              aria-expanded="false"
              aria-controls="filters"
              data-tip="Filters"
              data-tip-note="Show only some levels, elements, links or origins"
            >
              <Icon name="filter" />
              Filters<b id="fcount"></b>
            </button>
          </div>
        </div>
        <div className="hud zoom" role="group" aria-label="Zoom">
          <button type="button" id="zin" aria-label="Zoom in" data-tip="Zoom in">
            <Icon name="plus" />
          </button>
          <button type="button" id="zout" aria-label="Zoom out" data-tip="Zoom out">
            <Icon name="minus" />
          </button>
          <button
            type="button"
            id="zfit"
            aria-label="Fit the whole map"
            data-tip="Whole map"
            data-tip-note="Back to the default view · also Escape or a double click"
          >
            <Icon name="fit" />
          </button>
          <button type="button" id="zfull" data-fullscreen="" aria-label="Full screen" data-tip="Full screen">
            <Icon name="fullscreen" />
          </button>
          <button
            type="button"
            id="zinfo"
            aria-label="About this map"
            data-tip="About this map"
            data-tip-note="Where the links come from and what is personal work"
          >
            <Icon name="info" />
          </button>
        </div>
        <div className="hud legend">
          <span
            style={{ color: 'var(--n1)' }}
            data-tip="Technology need"
            data-tip-note="What a system needs to run"
          >
            <b></b>Technology need
          </span>
          <span
            style={{ color: 'var(--n2)' }}
            data-tip="Critical system"
            data-tip-note="A system Europe relies on"
          >
            <b></b>Critical system
          </span>
          <span
            style={{ color: 'var(--n3)' }}
            data-tip="Strategic function"
            data-tip-note="A function Europe must keep running"
          >
            <b></b>Strategic function
          </span>
          <span
            style={{ color: 'var(--fin)' }}
            data-tip="Sovereignty"
            data-tip-note="Europe’s capacity to keep its essential functions running"
          >
            <b></b>Sovereignty
          </span>
          {/* The sources and the line styles are in How to read (DEC-108): the legend names the rings only. */}
        </div>
        <section className="tables closed" id="tables" aria-label="The two mapping tables"></section>
        <aside className="filters closed" id="filters" aria-label="Filters">
          <header>
            <span className="k" data-tip="Filters" data-tip-note="Show only what is ticked">
              Filters
            </span>
            <button type="button" id="fclose" aria-label="Close the filters" data-tip="Close the filters">
              <Icon name="close" />
            </button>
          </header>
          <div className="body" id="fbody"></div>
        </aside>
        <DetailPanel />
      </div>
    </main>
  );
}
