import { lazy, Suspense, useLayoutEffect } from 'react';
import { Link, useLocation, useNavigationType } from 'react-router';
import { SiteNav } from '~/components/SiteNav';
import { SiteFooter } from '~/components/SiteFooter';
import { metaForPath } from '~/meta';
import { Breadcrumb } from '~/components/Breadcrumb';
import {
  courseOf,
  courses,
  isGroup,
  isLink,
  projectsOf,
  type Course,
  type CourseProject,
  type ProjectLink,
} from './catalogue';
import { gridPoints } from './nyc-taxi/data';
import { CartographyCardPicture } from './cartography/CardPicture';
import { SpeechCardPicture } from './speech/CardPicture';
import { EFREI_URL, EfreiLogo, OriginStrip } from './origin';
// The Observatory's picture needs the map and the edition: loaded after the page, so the list stays light.
const ObservatoryCardPicture = lazy(() =>
  import('./sovereignty-observatory/CardPicture').then((m) => ({ default: m.ObservatoryCardPicture })),
);
// The group's picture draws the edition's chains with the Observatory's icons: loaded after the page too (DEC-103).
const SovereigntyGroupPicture = lazy(() =>
  import('./sovereignty-observatory/GroupPicture').then((m) => ({ default: m.SovereigntyGroupPicture })),
);
import './courses.css';
import { markFromCourses } from './arrival';

export const meta = () => metaForPath('/courses');

function TaxiVisual() {
  return (
    <svg viewBox="0 0 460 430">
      <defs>
        <radialGradient id="project-glow">
          <stop stopColor="#a9e7f1" stopOpacity=".12" />
          <stop offset="1" stopColor="#061018" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="230" cy="210" r="210" fill="url(#project-glow)" />
      {[100, 200, 300, 400].map((x) => (
        <path key={x} d={`M${x} 0V430M0 ${x}H460`} stroke="#a9e7f1" strokeOpacity=".07" />
      ))}
      {gridPoints()
        .filter((p) => p.lon > -74.08 && p.lon < -73.72 && p.lat > 40.59 && p.lat < 40.87)
        .map((p) => (
          <circle
            key={`${p.lon}-${p.lat}`}
            cx={((p.lon + 74.08) / 0.36) * 460}
            cy={430 - ((p.lat - 40.59) / 0.28) * 430}
            r={Math.max(0.8, Math.sqrt(p.trips) / 12)}
            fill={p.trips > 1000 ? '#f6d77a' : '#a9e7f1'}
            opacity=".8"
          />
        ))}
      <text x="24" y="400" fill="#abc4cd" fontSize="10" letterSpacing="2">
        PICKUPS / 1 KM CELLS
      </text>
    </svg>
  );
}

const visuals: Record<string, () => React.ReactNode> = {
  'nyc-taxi': TaxiVisual,
  // Until the picture arrives, an empty frame of its size holds its place: nothing below it moves (DEC-106).
  'sovereignty-observatory': () => (
    <Suspense fallback={<svg viewBox="0 0 460 520" className="course-pic" />}>
      <ObservatoryCardPicture />
    </Suspense>
  ),
  cartography: CartographyCardPicture,
  speech: SpeechCardPicture,
};

/** The picture of a group of projects, by its anchor. */
const groupVisuals: Record<string, () => React.ReactNode> = {
  'european-technology-sovereignty': () => (
    <Suspense fallback={<svg viewBox="0 0 460 520" className="course-pic" />}>
      <SovereigntyGroupPicture />
    </Suspense>
  ),
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "2026-11-22" → "22 Nov 2026", the same on the server and in the browser. */
const dayMonthYear = (iso: string) => {
  const [year, month, day] = iso.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
};

/** One project: its copy, its facts and its picture. The number runs through the course, groups included. */
function ProjectEntry({
  course,
  project,
  within,
  nested = false,
}: {
  course: Course;
  project: CourseProject;
  /** The course or the group the project sits in, named in its eyebrow. */
  within: string;
  /** Inside a group: its title is one heading level down. */
  nested?: boolean;
}) {
  const Title = nested ? 'h5' : 'h4';
  const className = `project-entry${project.compact ? ' project-entry--compact' : ''}`;
  const content = (
    <>
      <div className="project-entry__copy">
        <p className="eyebrow project-entry__eyebrow">
          <span>
            {String(projectsOf(course).indexOf(project) + 1).padStart(2, '0')} / {within.toUpperCase()}
          </span>
          <time className="project-entry__released" dateTime={project.released}>
            Released {dayMonthYear(project.released)}
          </time>
        </p>
        <Title>
          {project.title}
          <br />
          <em>{project.subtitle}</em>
        </Title>
        <p>{project.summary}</p>
        <p className="project-entry__facts">
          {project.facts.map((f) => (
            <span key={f}>{f}</span>
          ))}
        </p>
        {project.read ? (
          // A document: its links, each opening its PDF in a new tab, the translation first (DEC-120).
          <p className="project-entry__actions">
            <a className="project-entry__action" href={project.path} target="_blank" rel="noopener">
              {project.read} · PDF <span aria-hidden="true">↗</span>
            </a>
            {project.original && (
              <a
                className="project-entry__action project-entry__action--second"
                href={project.original.path}
                target="_blank"
                rel="noopener"
              >
                {project.original.label} · PDF <span aria-hidden="true">↗</span>
              </a>
            )}
          </p>
        ) : (
          <span className="project-entry__action">
            Open the project <span aria-hidden="true">→</span>
          </span>
        )}
      </div>
      <div className="project-entry__visual" aria-hidden="true">
        {visuals[project.slug]?.()}
      </div>
    </>
  );
  // A document holds its own links; a page of the site is one link, opened with the site's transition (DEC-111).
  return project.read ? (
    <article id={project.slug} className={`${className} project-entry--document`}>
      {content}
    </article>
  ) : (
    <Link
      id={project.slug}
      to={project.path}
      className={className}
      prefetch="intent"
      viewTransition
      onClick={() => markFromCourses(project.path)}
    >
      {content}
    </Link>
  );
}

/** A line to a project of another course (DEC-120): what it is to this course, the project's title, its course. A click
 *  glides to the project's entry on this page, the folds around it opened; without scripts, the anchor does it. */
function ProjectLinkLine({ entry }: { entry: ProjectLink }) {
  const course = courseOf(entry.link);
  const project = projectsOf(course).find((p) => p.slug === entry.link)!;
  const glide = (event: React.MouseEvent) => {
    const target = document.getElementById(project.slug);
    if (!target) return;
    event.preventDefault();
    setAtOnce(foldsAround(target), () => true);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' });
  };
  return (
    <Link to={`/courses#${project.slug}`} className="course__link" onClick={glide}>
      <span className="course__link-label">{entry.label}</span>
      <span className="course__link-title">{project.title}</span>
      <span className="course__link-where">
        In {course.title} <span aria-hidden="true">→</span>
      </span>
    </Link>
  );
}

/** Opens or closes folds at once, so the page lands still: it is laid out with them set, then later folds ease again. */
function setAtOnce(
  folds: (HTMLDetailsElement | null)[],
  open: (fold: HTMLDetailsElement) => boolean,
  then?: () => void,
) {
  const shown = folds.filter((fold): fold is HTMLDetailsElement => fold !== null);
  for (const fold of shown) fold.classList.add('is-instant');
  for (const fold of shown) fold.open = open(fold);
  then?.();
  void document.body.offsetHeight;
  for (const fold of shown) fold.classList.remove('is-instant');
}

/** The folds that hold an element, itself included when it is one, from the nearest out. */
function foldsAround(target: Element) {
  const folds: HTMLDetailsElement[] = [];
  for (let up = target.closest('details'); up; up = up.parentElement?.closest('details') ?? null)
    folds.push(up);
  return folds;
}

/** "https://fr.linkedin.com/in/ma%C3%AFa-allayrangue/" → "linkedin.com/in/maïa-allayrangue", as the teacher card shows
 *  it: no scheme, no country or www, the name in its own letters. */
const linkedinLabel = (url: string) =>
  decodeURIComponent(url.replace(/^https?:\/\/([a-z]+\.)?(?=linkedin\.com)/, '').replace(/\/$/, ''));

/** Where the reader lands on the Courses page (DEC-106).
 *  Back or Forward: the folds they had open stay open and the others closed, so the browser returns them to the same
 *  place. A link to an anchor (a course, a group, a project): the folds above it open and the page lands on it; a
 *  course opens its Projects; a group's anchor opens the group. On arrival only Data Visualisation & BI's Projects is
 *  open (`open`, DEC-120); the groups and where it comes from are folded. The folds' state is remembered for each visit
 *  of the page (by history entry). */
function useArrival() {
  const { hash, key } = useLocation();
  const how = useNavigationType();
  useLayoutEffect(() => {
    const memory = `courses-folds:${key}`;
    let saved: string[] | null = null;
    try {
      saved = JSON.parse(sessionStorage.getItem(memory) ?? 'null') as string[] | null;
    } catch {
      /* private browsing: the page opens folded */
    }
    if (how === 'POP' && saved) {
      const open = saved;
      setAtOnce([...document.querySelectorAll<HTMLDetailsElement>('details[data-fold]')], (fold) =>
        open.includes(fold.dataset.fold ?? ''),
      );
    } else {
      const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
      if (target) {
        const folds: (HTMLDetailsElement | null)[] = foldsAround(target);
        if (target.classList.contains('course')) folds.push(target.querySelector('details.course__projects'));
        setAtOnce(
          folds,
          () => true,
          () => target.scrollIntoView({ block: 'start' }),
        );
      }
    }
    const save = () => {
      try {
        const open = [...document.querySelectorAll<HTMLDetailsElement>('details[data-fold][open]')];
        sessionStorage.setItem(memory, JSON.stringify(open.map((fold) => fold.dataset.fold)));
      } catch {
        /* private browsing: nothing to remember */
      }
    };
    document.addEventListener('toggle', save, true);
    return () => {
      save();
      document.removeEventListener('toggle', save, true);
    };
  }, [hash, key, how]);
}

export default function CoursesPage() {
  useArrival();
  return (
    <div className="page projects-page">
      <SiteNav />
      <main className="projects-index">
        <Breadcrumb trail={[['Courses']]} />
        <p className="eyebrow">COMPUTER ENGINEERING COURSES</p>
        <h1>
          Courses. <em>What I built in each.</em>
        </h1>
        {/* Who takes these courses, in the EFREI case's own words, and the way to that case (DEC-120). */}
        <p className="lede">
          Engineering degree in Computer Science, Big Data & Machine Learning at EFREI: year 2 of 3, as an
          apprentice at Verisure. Each course, its teacher, and the projects made for it.{' '}
          <Link to="/education/study-efrei" prefetch="intent" viewTransition>
            {/* A non-breaking space: the arrow never sits alone on a line. */}
            My EFREI path&nbsp;<span aria-hidden="true">→</span>
          </Link>
        </p>

        {courses.map((course) => (
          <section key={course.id} id={course.id} className="course" aria-labelledby={`${course.id}-title`}>
            <header className="course__head">
              <div>
                <p className="eyebrow course__school">
                  {/* The logo leads to the school's site, in a new tab like the teachers' links (DEC-120). */}
                  <a
                    className="course__school-link"
                    href={EFREI_URL}
                    target="_blank"
                    rel="noopener"
                    aria-label="EFREI website (opens in a new tab)"
                  >
                    <EfreiLogo />
                  </a>{' '}
                  {course.programme}
                </p>
                <h2 id={`${course.id}-title`}>{course.title}</h2>
              </div>
              <div className="course__teacher-card">
                <dl className="course__teacher">
                  <dt>Teacher</dt>
                  <dd>{course.teacher.name}</dd>
                  <dt>LinkedIn</dt>
                  <dd>
                    <a href={course.teacher.linkedin} target="_blank" rel="noopener">
                      {linkedinLabel(course.teacher.linkedin)} ↗
                    </a>
                  </dd>
                  {course.teacher.email && (
                    <>
                      <dt>Email</dt>
                      <dd>
                        <a href={`mailto:${course.teacher.email}`}>{course.teacher.email}</a>
                      </dd>
                    </>
                  )}
                </dl>
              </div>
            </header>

            {/* Open on arrival for the course that says so, folded for the others (DEC-120); a link to the course or one
                of its projects opens it. */}
            <details className="course__projects" data-fold={`projects:${course.id}`} open={course.open}>
              <summary className="course__projects-title">
                <h3>Projects</h3>
                <span className="course__projects-count">{projectsOf(course).length}</span>
                <span className="course__projects-toggle" aria-hidden="true" />
              </summary>
              {course.projects.map((entry) =>
                isLink(entry) ? (
                  <ProjectLinkLine key={`link:${entry.link}`} entry={entry} />
                ) : isGroup(entry) ? (
                  <details key={entry.id} id={entry.id} className="course__group" data-fold={entry.id}>
                    {/* In reading order (DEC-105): the title, the question, the way into the projects; the picture
                        on the right. Where the work comes from is its own fold, first inside the section. */}
                    <summary className="course__group-title">
                      <h4>{entry.title}</h4>
                      <span className="course__group-summary">{entry.summary}</span>
                      <span className="course__group-action">
                        The {entry.projects.length} projects
                        <span className="course__projects-toggle" aria-hidden="true" />
                      </span>
                      {groupVisuals[entry.id] && (
                        <span className="course__group-visual" aria-hidden="true">
                          {groupVisuals[entry.id]()}
                        </span>
                      )}
                    </summary>
                    <div className="course__group-projects">
                      {entry.origin && (
                        <details className="course__origin" data-fold={`origin:${entry.id}`}>
                          <summary className="course__origin-title">
                            <EfreiLogo />
                            <span className="course__origin-label">Where it comes from</span>
                            <span className="course__projects-toggle" aria-hidden="true" />
                          </summary>
                          <OriginStrip />
                        </details>
                      )}
                      {entry.projects.map((project) => (
                        <ProjectEntry
                          key={project.slug}
                          course={course}
                          project={project}
                          within={entry.title}
                          nested
                        />
                      ))}
                    </div>
                  </details>
                ) : (
                  <ProjectEntry key={entry.slug} course={course} project={entry} within={course.title} />
                ),
              )}
            </details>
          </section>
        ))}
      </main>
      <SiteFooter />
    </div>
  );
}
