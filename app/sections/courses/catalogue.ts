// Courses, their teachers and the projects built for them. Add a course or a project here.

export interface Teacher {
  name: string;
  linkedin: string;
  /** Shown when the teacher gave it. */
  email?: string;
}

export interface CourseProject {
  slug: string;
  /** Its page on the site, or its document (with `read`). */
  path: string;
  /** A document, not a page (a PDF): it opens in a new tab, its way in named by this label, e.g. "Read the speech". */
  read?: string;
  /** The document in its original language, a second way in beside the first, e.g. the French speech (DEC-120). */
  original?: { label: string; path: string };
  title: string;
  subtitle: string;
  summary: string;
  facts: string[];
  /** When the project was released (ISO date), shown on its entry so a reader sees how recent it is (DEC-112). */
  released: string;
  /** Shown small: a side project of the course, after its main subject (DEC-103). */
  compact?: boolean;
}

/** Projects on one subject, gathered in their own fold inside the course's Projects. */
export interface ProjectGroup {
  /** Anchor on the Courses page, e.g. "european-technology-sovereignty". Arriving at it opens the fold. */
  id: string;
  title: string;
  summary: string;
  projects: CourseProject[];
  /** Shows where the work comes from: the EFREI speech, the cartography, the Observatory (DEC-105). */
  origin?: boolean;
}

/** A line that leads to a project of another course, where this course's work went on (DEC-120). It names the
 *  project and its course from the catalogue, so each keeps one name. */
export interface ProjectLink {
  /** The slug of the project it leads to. */
  link: string;
  /** What the project is to this course, e.g. "Its fruit". */
  label: string;
}

export type CourseEntry = CourseProject | ProjectGroup | ProjectLink;

export interface Course {
  /** Anchor on the Courses page, e.g. "data-visualisation-bi". */
  id: string;
  title: string;
  /** The programme the course belongs to. The school itself shows as its logo beside it (DEC-105). */
  programme: string;
  teacher: Teacher;
  /** The projects in reading order: a project alone, a group of projects on one subject, or a line to a project of
   *  another course. The main subject comes first and shows largest (DEC-103). */
  projects: CourseEntry[];
  /** Its Projects open on arrival; the others stay folded until opened or linked to (DEC-120). */
  open?: boolean;
}

export const isGroup = (entry: CourseEntry): entry is ProjectGroup => 'projects' in entry;
export const isLink = (entry: CourseEntry): entry is ProjectLink => 'link' in entry;

/** Every project of a course, groups opened, in reading order. A line to another course's project is not counted. */
export const projectsOf = (course: Course) =>
  course.projects.flatMap((e) => (isGroup(e) ? e.projects : isLink(e) ? [] : [e]));

export const courses: Course[] = [
  {
    id: 'data-visualisation-bi',
    title: 'Data Visualisation & BI',
    open: true,
    programme: 'ING2 Big Data & Machine Learning',
    teacher: {
      name: 'Mano Mathew',
      linkedin: 'https://www.linkedin.com/in/manomathew/',
      email: 'mathew.mano@gmail.com',
    },
    projects: [
      {
        id: 'european-technology-sovereignty',
        title: 'European Technology Sovereignty',
        origin: true,
        summary:
          'Is Europe’s technological sovereignty strengthening or weakening, and where? The Observatory measures it, edition after edition. The cartography sets what it rests on.',
        projects: [
          {
            slug: 'sovereignty-observatory',
            path: '/courses/sovereignty-observatory',
            title: 'European Technology Sovereignty Observatory',
            subtitle: 'Where Europe relies on others, and what to do first.',
            summary:
              'Three value chains, from raw materials to the systems Europe relies on: who supplies each stage, which dependencies are real, and which lever fits.',
            facts: ['Edition 2026', 'EU trade 2015–2025, € and tonnes', 'Python · React · SVG'],
            released: '2026-11-28',
          },
          {
            slug: 'cartography',
            path: '/courses/cartography',
            title: 'Systemic cartography',
            subtitle: 'What Europe’s sovereignty rests on, from its needs to its levers.',
            summary:
              'The backbone the Observatory reads, in four blocks: what Europe’s sovereignty depends on, who holds each step of the chain, whether a second supplier is really independent, and how close Europe is to its own targets. A fifth block, What if, runs on them: cut one link and follow the shock.',
            facts: [
              '5 blocks and an evidence map',
              'Official EU texts and EU trade data',
              'D3 · React · SVG',
            ],
            released: '2026-11-22',
          },
        ],
      },
      {
        slug: 'nyc-taxi',
        path: '/courses/nyc-taxi',
        title: 'NYC Taxi',
        subtitle: 'One day, different journeys.',
        summary:
          'One Thursday of New York taxi trips: when people travel, where they go, how long it takes and what it costs.',
        facts: ['97,986 trips', '15 January 2015', 'Python · Plotly · Jupyter'],
        released: '2026-11-07',
        compact: true,
      },
    ],
  },
  {
    // Where the European Technology Sovereignty work was born (DEC-120): the speech, then its fruit, the cartography,
    // which stays with the Data Visualisation & BI course that delivered it.
    id: 'rhetoric-argumentation',
    title: 'Rhetoric and Argumentation',
    programme: 'ING2 Big Data & Machine Learning',
    teacher: {
      name: 'Maïa Allayrangue',
      linkedin: 'https://fr.linkedin.com/in/ma%C3%AFa-allayrangue',
    },
    projects: [
      {
        slug: 'speech',
        // The faithful English translation first, for the site's readers; the speech as spoken, in French, beside it.
        path: '/assets/courses/speech-european-technological-sovereignty-en.pdf',
        read: 'Read the speech in English',
        original: {
          label: 'French original',
          path: '/assets/courses/speech-european-technological-sovereignty-fr.pdf',
        },
        title: 'For European technological sovereignty',
        subtitle: 'Who calculates the price of our dependence?',
        summary:
          'You run a French car plant with 500 employees. This morning, China blocks the rare earths your electric motors need. Europe must strengthen its technological sovereignty, not to seek autarky, but to secure its resilience.',
        facts: ['Plea · 5 minutes', 'Eight steps, hook to close', 'Spoken in French'],
        released: '2026-11-27',
      },
      { link: 'cartography', label: 'Its fruit' },
    ],
  },
];

export const courseOf = (projectSlug: string) =>
  courses.find((c) => projectsOf(c).some((p) => p.slug === projectSlug))!;
