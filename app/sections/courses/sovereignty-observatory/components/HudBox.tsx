// A box of the cockpit in the cartography's language: a dashed hairline in its tone, a monospace uppercase label with
// its line icon, then the text. One component for every box (question, reading, takeaway, lever, formula…), so
// they all look alike and none looks like a notebook cell.
import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

export type Tone = 'cyan' | 'gold' | 'green' | 'red' | 'dim' | 'orange';

interface Props {
  icon: IconName;
  label: ReactNode;
  tone?: Tone;
  children: ReactNode;
  className?: string;
}

/** The label of a box, or of any block: icon, then monospace uppercase text. */
export function HudLabel({
  icon,
  children,
  tone = 'cyan',
}: {
  icon: IconName;
  children: ReactNode;
  tone?: Tone;
}) {
  // A label written "Takeaway · bad for Europe" reads as two lines: its title, then what qualifies it (DEC-070).
  const text = flat(children);
  const parts = text ? text.split(/\s+·\s+/).filter(Boolean) : null;
  return (
    <span className={`obs-hud-label obs-tone--${tone}`}>
      <Icon name={icon} />
      {parts && parts.length > 1 ? (
        <span className="obs-hud-label__text">
          <span>{parts[0]}</span>
          {parts.slice(1).map((p) => (
            <span key={p} className="obs-hud-label__sub">
              {p}
            </span>
          ))}
        </span>
      ) : (
        children
      )}
    </span>
  );
}

/** Children made only of text and numbers, as one string; anything richer stays as it is. */
function flat(children: ReactNode): string | null {
  if (typeof children === 'string' || typeof children === 'number') return String(children);
  if (Array.isArray(children) && children.every((c) => typeof c === 'string' || typeof c === 'number'))
    return children.join('');
  return null;
}

export function HudBox({ icon, label, tone = 'cyan', children, className }: Props) {
  return (
    <section className={`obs-hud-box obs-tone--${tone}${className ? ` ${className}` : ''}`}>
      <HudLabel icon={icon} tone={tone}>
        {label}
      </HudLabel>
      <div className="obs-hud-box__body">{children}</div>
    </section>
  );
}
