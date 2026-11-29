import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { sectionPath } from '~/content';
import { sections } from '~/sections';
import { site } from '~/site';

/**
 * The header of every document page (DEC-111). A bar: who (portrait, name, role), and Contact as the call to action.
 * Under it, the sections in one line, the current one underlined in gold. Below 1100 px the sections fold into a
 * menu that opens smoothly. Every link changes page with the site's transition.
 */
export function SiteNav() {
  const { pathname } = useLocation();
  // The menu is open on the page where it was opened: a new page closes it. Esc closes it too.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (next: boolean) => setOpenOn(next ? pathname : null);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenOn(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  const contact = sections.find((s) => s.slug === 'contact');
  const others = sections.filter((s) => s !== contact);
  return (
    <header className={`site-header${open ? ' is-open' : ''}`}>
      <div className="site-header__bar">
        <Link className="site-header__name" to="/" viewTransition>
          <img src="/assets/portrait-128.webp" alt="" width={36} height={36} />
          <span>
            {site.name}
            <small>{site.role}</small>
          </span>
        </Link>
        <div className="site-header__actions">
          {contact && (
            <NavLink
              className="site-header__contact"
              to={sectionPath(contact)}
              prefetch="intent"
              viewTransition
            >
              {contact.title}
            </NavLink>
          )}
          <button
            type="button"
            className="site-header__menu"
            aria-expanded={open}
            aria-controls="site-sections"
            onClick={() => setOpen(!open)}
          >
            <span className="site-header__menu-icon" aria-hidden="true" />
            <span className="site-header__menu-label">Menu</span>
          </button>
        </div>
      </div>
      <nav id="site-sections" className="site-header__sections" aria-label="Sections">
        <ul>
          {others.map((s) => (
            <li key={s.slug}>
              <NavLink to={sectionPath(s)} prefetch="intent" viewTransition>
                {s.title}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
