// The European Technology Sovereignty Observatory, edition page (DEC-024, DEC-051): a priority cockpit, full window
// like the cartography (DEC-053), with a thin path back to the site in its top bar. Every figure comes from the
// edition file (edition.ts); every reading is the one Stéphane validated (DEC-050).
import { metaForPath } from '~/meta';
import { Cockpit } from './cockpit/Cockpit';
import 'katex/dist/katex.min.css';
import '../courses.css';
import './observatory.css';
import './cockpit.css';

export const meta = () => metaForPath('/courses/sovereignty-observatory');

export default function SovereigntyObservatory() {
  return (
    <main className="obs obs-page">
      <Cockpit />
    </main>
  );
}
