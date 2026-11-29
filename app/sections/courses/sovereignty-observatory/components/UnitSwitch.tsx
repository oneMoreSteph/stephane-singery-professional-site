// The € / tonnes switch (DEC-039): a glass segmented control, part of the view state. Euros favour expensive goods,
// tonnes heavy ones: the title of the control says so.
import type { Unit } from '../edition';

interface Props {
  unit: Unit;
  onChange: (unit: Unit) => void;
  /** A step that has no trade figure does not change with the unit. */
  disabled?: boolean;
}

export function UnitSwitch({ unit, onChange, disabled = false }: Props) {
  return (
    <div className="obs-seg" role="group" aria-label="Unit of the trade figures">
      {(
        [
          ['eur', '€ Value'],
          ['t', 'Tonnes'],
        ] as const
      ).map(([value, label]) => (
        <button
          key={value}
          type="button"
          aria-pressed={unit === value}
          disabled={disabled}
          onClick={() => onChange(value)}
          data-tip={value === 'eur' ? 'By value, in euros' : 'By weight, in tonnes'}
          data-tip-note={
            value === 'eur'
              ? 'Favours expensive goods: one chip-making machine weighs little but costs millions'
              : 'Favours heavy goods: raw materials weigh more than they cost'
          }
        >
          {label}
        </button>
      ))}
    </div>
  );
}
