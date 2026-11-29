// A reading told in parts (DEC-068): the validated sentence is cut at its ";" and between its sentences, and each part
// opens with a drawn icon that says what it brings: good for Europe (green, rising), bad (red, falling), both (amber
// balance), an action (gold lever), or a plain fact. The words stay as validated; only the first letter of a part is
// capitalised.
import { Icon, type IconName } from '../components/Icon';
import { RichInline, type LinkResolver } from '../components/RichText';

type Kind = 'good' | 'bad' | 'mixed' | 'action' | 'fact';

const BAD =
  /\b(buys? (far |clearly )?more|bought more|deficit|dependenc|chokepoint|tightened|miss(es)? its|short\b|falls?\b|fell\b|loses?\b|losing|slipping|below\b|under balance|only apparent|no stage compensates|hides|deepened|larger hold|takes?,? a larger|moves towards china|fewer than half|rests on|no member state carries|is first at most|buys weight|^four do not)/i;
const GOOD =
  /\b(sells? more|sells value|strength|surplus|\bmet\b|diversified|keeps its weight|closing|at least a fifth|back near|grow\b)/i;

const KINDS: Record<Kind, { icon: IconName; colour: string; tip: string }> = {
  good: { icon: 'trendUp', colour: '#7fe0b0', tip: 'Good for Europe' },
  bad: { icon: 'trendDown', colour: '#f07a68', tip: 'Bad for Europe' },
  mixed: { icon: 'scale', colour: '#f1d36b', tip: 'Good and bad together' },
  action: { icon: 'lever', colour: '#f6d77a', tip: 'What to do' },
  fact: { icon: 'takeaway', colour: '#9fbec6', tip: 'What it says' },
};

/** The parts of a reading, each with what it brings. */
export function splitReading(text: string, actions = false): { text: string; kind: Kind }[] {
  return text
    .split(/;\s+|(?<=[.!?])\s+(?=[A-Z0-9💻📡🛰])/u)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const bad = BAD.test(part);
      const good = GOOD.test(part);
      const kind: Kind = actions ? 'action' : bad && good ? 'mixed' : bad ? 'bad' : good ? 'good' : 'fact';
      return { text: part.charAt(0).toUpperCase() + part.slice(1), kind };
    });
}

/** A reading as a short list: one part per line, its icon first. */
export function ReadingParts({
  text,
  resolve,
  actions = false,
}: {
  text: string;
  resolve: LinkResolver;
  actions?: boolean;
}) {
  const parts = splitReading(text, actions);
  return (
    <ul className="obs-parts">
      {parts.map((p) => (
        <li key={p.text}>
          <span
            className="obs-parts__icon"
            style={{ color: KINDS[p.kind].colour }}
            data-tip={KINDS[p.kind].tip}
          >
            <Icon name={KINDS[p.kind].icon} />
          </span>
          <span>
            <RichInline text={p.text} resolve={resolve} />
          </span>
        </li>
      ))}
    </ul>
  );
}
