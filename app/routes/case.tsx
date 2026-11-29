import { Link, useLocation } from 'react-router';
import { CaseValue } from '~/cases/CaseWindow';
import { Beats } from '~/components/Beats';
import { findCase, sectionPath } from '~/content';
import { metaForPath } from '~/meta';
import type { Route } from './+types/case';

export const meta: Route.MetaFunction = ({ location }) => metaForPath(location.pathname);

export default function CasePage() {
  const found = findCase(useLocation().pathname.split('/')[2]);
  if (!found) return null;
  const { section, item } = found;
  return (
    <article>
      <p className="eyebrow">{item.tag}</p>
      <h1>{item.title}</h1>
      <p className="lede">{item.takeaway}</p>
      <Beats beats={item.beats} />
      {item.value && <CaseValue value={item.value} />}
      <p>
        <Link to={sectionPath(section)} viewTransition>
          ← {section.title}
        </Link>
      </p>
    </article>
  );
}
