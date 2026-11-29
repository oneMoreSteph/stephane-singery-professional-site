// The banner of the country view (DEC-084): which member state every figure shows, what that means, and the way back to
// the EU27. It sits between the title and the watches. Also the chart that has no member-state data.
import { FIRST, LAST } from '../edition';
import { Flag } from '../components/Flag';
import { Icon } from '../components/Icon';
import { memberName } from './items';

export function MemberBanner({ code, onLeave }: { code: string; onLeave: () => void }) {
  const name = memberName(code);
  return (
    <section className="obs-mbanner" aria-label={`Member view: ${name}`}>
      <span className="obs-mbanner__flag">
        <Flag code={code} />
      </span>
      <p className="obs-mbanner__who">
        <strong>{name}</strong>
        <span>
          Country view, {FIRST}–{LAST}
        </span>
      </p>
      <p
        className="obs-mbanner__scope"
        data-tip={`Every figure shows ${name} alone`}
        data-tip-note={`Its trade with states outside the EU, ${FIRST}–${LAST}, and its share of the world's top R&D investors. The charts comparing the 27 member states light it in gold. Defence R&T is published for the EU27 only. A member state's figures include goods passing through its ports (the Netherlands and Belgium most of all).`}
      >
        <span className="obs-line">
          <Icon name="check" /> {name}’s own figures, every year
        </span>
        <span className="obs-line">
          <Icon name="check" /> The 27-state charts light it in gold
        </span>
      </p>
      <button
        type="button"
        className="obs-pill obs-mbanner__leave"
        onClick={onLeave}
        data-tip="Back to the EU27"
        data-tip-note="Every figure turns back to the EU27"
      >
        <Icon name="close" /> Back to EU27
      </button>
    </section>
  );
}

/** In place of a chart whose measure the source publishes for the EU27 only (DEC-084). */
export function NoCountryData({ code, onLeave }: { code: string; onLeave: () => void }) {
  const name = memberName(code);
  return (
    <section className="obs-nodata" aria-label={`No ${name} data for this chart`}>
      <Flag code={code} />
      <h3>No {name} data for this chart</h3>
      <p>The source publishes this measure for the EU27 only. Go back to the EU27 to read it.</p>
      <button type="button" className="obs-pill" onClick={onLeave}>
        <Flag code="EU" /> Back to EU27
      </button>
    </section>
  );
}
