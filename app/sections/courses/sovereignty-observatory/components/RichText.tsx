// Renders a validated reading (a small subset of Markdown) as React elements: "- " bullets (two spaces = nested),
// **bold**, *italic*, `code`, [links](#anchor) and $math$ (typeset by KaTeX, the only HTML inserted as such). A link to a step of the
// notebook leads to the same step of the story; a step the story does not show becomes plain text.
import { Fragment, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Glyphs } from './Icon';
import { typeset, withSymbols } from '../cockpit/Formula';
import { VIEW_CARDS } from '../cockpit/viewFacts';

/** Turns a notebook anchor (#sub-4-4, #section-6) into the address of a step of the story, or null. */
export type LinkResolver = (href: string) => string | null;

const INLINE = /(\$[^$]+\$|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;

function inline(text: string, resolve: LinkResolver): ReactNode[] {
  return text.split(INLINE).map((piece, i) => {
    if (piece.startsWith('**') && piece.endsWith('**'))
      return <strong key={i}>{inline(piece.slice(2, -2), resolve)}</strong>;
    if (piece.startsWith('`') && piece.endsWith('`')) return <code key={i}>{piece.slice(1, -1)}</code>;
    if (piece.length > 2 && piece.startsWith('$') && piece.endsWith('$'))
      return (
        <span
          key={i}
          className="obs-math-inline"
          dangerouslySetInnerHTML={{ __html: typeset(withSymbols(piece.slice(1, -1)), false) }}
        />
      );
    if (piece.startsWith('*') && piece.endsWith('*') && piece.length > 2)
      return <em key={i}>{inline(piece.slice(1, -1), resolve)}</em>;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(piece);
    if (link) {
      const to = resolve(link[2]);
      // A link to a step of the notebook ("8.2") reads as that view's question, so a visitor knows where it leads.
      const step = /^#sub-(\d+)-(\d+)$/.exec(link[2]);
      const ask = step ? VIEW_CARDS[`${step[1]}-${step[2]}`]?.ask : undefined;
      if (to && ask)
        return (
          <Link
            key={i}
            to={to}
            preventScrollReset
            className="obs-view-link"
            data-tip="Open this view"
            data-tip-note={ask}
          >
            → {ask}
          </Link>
        );
      return to ? (
        <Link
          key={i}
          to={to}
          preventScrollReset
          data-tip="Open this view"
          data-tip-note="The figure the analysis refers to"
        >
          <Glyphs text={link[1]} />
        </Link>
      ) : (
        <Fragment key={i}>
          <Glyphs text={link[1]} />
        </Fragment>
      );
    }
    return (
      <Fragment key={i}>
        <Glyphs text={piece} />
      </Fragment>
    );
  });
}

interface Item {
  text: string;
  children: string[];
}

/** Groups "- " lines into items, "  - " lines into their parent's sub-items; other lines are paragraphs. */
function blocks(source: string): (Item | string)[] {
  const out: (Item | string)[] = [];
  for (const line of source.split('\n')) {
    if (!line.trim()) continue;
    const last = out[out.length - 1];
    if (line.startsWith('  - ') && last && typeof last !== 'string') last.children.push(line.slice(4));
    else if (line.startsWith('- ')) out.push({ text: line.slice(2), children: [] });
    else out.push(line);
  }
  return out;
}

/** One line of a reading, inline (bold, italic, links, math), without a paragraph around it. */
export function RichInline({ text, resolve }: { text: string; resolve: LinkResolver }) {
  return <>{inline(text, resolve)}</>;
}

export function RichText({ source, resolve }: { source: string; resolve: LinkResolver }) {
  const parts = blocks(source);
  const rendered: ReactNode[] = [];
  let list: Item[] = [];
  const flush = () => {
    if (!list.length) return;
    rendered.push(
      <ul key={`list-${rendered.length}`}>
        {list.map((item) => (
          <li key={item.text}>
            {inline(item.text, resolve)}
            {item.children.length > 0 && (
              <ul>
                {item.children.map((child) => (
                  <li key={child}>{inline(child, resolve)}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>,
    );
    list = [];
  };
  for (const part of parts) {
    if (typeof part === 'string') {
      flush();
      rendered.push(<p key={`p-${rendered.length}`}>{inline(part, resolve)}</p>);
    } else list.push(part);
  }
  flush();
  return <>{rendered}</>;
}
