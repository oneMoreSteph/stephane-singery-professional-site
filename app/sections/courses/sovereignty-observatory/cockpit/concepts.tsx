// The concepts a part of the cockpit relies on, as a discreet row of chips: hovering one says what it is and why it
// matters; tapping one opens the view that illustrates it. Each concept is defined once (glossary.ts).
import { Link } from 'react-router';
import { Icon } from '../components/Icon';
import { addressOf } from '../hooks/useCockpitState';
import { CONCEPTS, type ConceptId } from './glossary';
import { whereIs } from './model';

export function ConceptChips({ ids }: { ids: ConceptId[] }) {
  if (!ids.length) return null;
  return (
    <p className="obs-concepts">
      <span className="obs-concepts__label">
        <Icon name="bulb" /> Concepts
      </span>
      {ids.map((id) => {
        const c = CONCEPTS[id];
        const at = c.view ? whereIs(c.view) : null;
        const tip = {
          'data-tip': c.name,
          'data-tip-kicker': 'Concept',
          'data-tip-note': `${c.what} Why it matters: ${c.why}${at ? ' Tap to see it illustrated.' : ''}`,
        };
        return at ? (
          <Link key={id} className="obs-concept" to={addressOf(at.lens, at.view)} preventScrollReset {...tip}>
            {c.name}
          </Link>
        ) : (
          <span key={id} className="obs-concept" tabIndex={0} {...tip}>
            {c.name}
          </span>
        );
      })}
    </p>
  );
}
