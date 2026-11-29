// Why each member state invests the share of its defence spending it does (DEC-073): one or two sentences of context
// from the news, with their sources, shown next to the EDA figure. Context, not data: no computation reads it.
import motivesFile from '../../../../../projects/sovereignty-observatory/data/context/defence_motives_2025.json';

export interface Source {
  title: string;
  publisher: string;
  /** null when the page gives no date. */
  date: string | null;
  url: string;
}
export interface Motive {
  why: string | null;
  sources: Source[];
}

const motives = motivesFile as { status: string; retrieved: string; member_states: Record<string, Motive> };

/** The context of one member state, by its code, when the research found a sourced one. */
export const motiveOf = (code: string | null | undefined): Motive | null => {
  const m = code ? motives.member_states[code] : undefined;
  return m?.why ? m : null;
};
