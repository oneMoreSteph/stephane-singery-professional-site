// A drawn line icon in the React markup of the cartography's pages; the same drawings as the engines' iconSvg.
import { ICON_PATHS, type IconName } from './icons';

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="carto-ico" viewBox="0 0 24 24" aria-hidden="true">
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}
