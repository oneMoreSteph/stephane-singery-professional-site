import { Link } from 'react-router';
import { Breadcrumb } from '~/components/Breadcrumb';
import { ContactLinks } from '~/components/ContactLinks';
import { SiteFooter } from '~/components/SiteFooter';
import { SiteNav } from '~/components/SiteNav';
import { metaForPath } from '~/meta';
import { site } from '~/site';
import type { Route } from './+types/page';

export const meta: Route.MetaFunction = ({ location }) => metaForPath(location.pathname);

export default function ContactPage() {
  return (
    <div className="page">
      <SiteNav />
      <main className="page__main">
        <Breadcrumb trail={[['Contact']]} />
        <img
          className="portrait"
          src="/assets/portrait-320.webp"
          alt={`Portrait of ${site.name}`}
          width="120"
          height="120"
        />
        <p className="eyebrow">CONTACT</p>
        <h1>Let’s talk.</h1>
        <p className="lede">
          {site.name}, {site.role}. Open to every domain where these skills grow, with a team to grow with.
          The quickest way to reach me is by email or LinkedIn.
        </p>
        {/* Where I am heading, in my cockpit line (DEC-110), and the project that shows it (DEC-121). */}
        <p className="lede">
          My next step: contributing to Europe’s technological sovereignty. Where it starts:{' '}
          <Link to="/courses#european-technology-sovereignty" viewTransition>
            European Technology Sovereignty&nbsp;<span aria-hidden="true">→</span>
          </Link>
        </p>
        <ContactLinks className="contact-links contact-links--large" withText />
      </main>
      <SiteFooter />
    </div>
  );
}
