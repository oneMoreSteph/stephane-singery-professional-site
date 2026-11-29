import type { ScaleId } from '../utils/levels';
// The story model: chapters made of steps; each step shows one scene and reads it with one validated text.
import type { ComponentType } from 'react';
import type { Unit } from '../edition';
import type { Box } from '../hooks/useZoom';
import type { Way } from '../scenes/kit';

/** What a tapped element of a scene shows in the story card: its evidence. */
export interface Evidence {
  id: string;
  title: string;
  kicker?: string;
  /** Label | value rows, units written in the values. */
  rows?: [string, string][];
  note?: string;
  /** A benchmark or target met or missed: said first, in its colour (DEC-072). */
  verdict?: { met: boolean; text: string };
  /** The member state the evidence is about, for its context from the news (DEC-073). */
  member?: string;
  /** Rows with a range: their value on their scale colours them (DEC-064). */
  ranges?: Record<string, { value: number; scale: ScaleId }>;
  /** The region of the world to zoom to, in scene units. */
  box?: Box;
}

export interface SceneProps {
  unit: Unit;
  /** The id of the element whose evidence is open, if any. */
  inspected: string | null;
  inspect: (evidence: Evidence | null) => void;
}

export interface Scene {
  /** The scene's own drawing area, in world units. */
  world: Box;
  /** On a phone, the part the scene opens on when the whole is too wide to read (the reader pans to the rest). */
  phoneWorld?: Box;
  Component: ComponentType<SceneProps>;
  /** What is better for Europe on this chart: shown in green right of its question (DEC-098). */
  direction?: Way;
  /** Small legend items shown under the stage: a colour swatch and its meaning. */
  legend?: {
    colour?: string;
    /** 'none': a title for the entries that follow (what the colours show). */
    shape?: 'dot' | 'line' | 'dash' | 'diamond' | 'square' | 'ring' | 'none';
    label: string;
  }[];
}

export interface Step {
  /** The notebook step it tells, e.g. "4-4"; also its address (?step=4-4). */
  id: string;
  title: string;
  /** 🤔 The question, and what its answer would change. */
  question: string;
  /** Key of the validated reading in texts_<edition>.json (💡 interpretation, 👉 takeaway). */
  text?: string;
  /** Formula and worked example, for the steps that build an indicator: the formula is LaTeX, typeset as mathematics;
   *  each symbol is written \sym{key}{…} and shows its name and meaning (SYMBOLS, cockpit/glossary.ts) on hover. */
  formula?: { tex: string; example: string };
  scene: Scene;
  /** Whether the € / tonnes switch changes this step. */
  units: boolean;
}

export interface Chapter {
  number: number;
  icon: string;
  title: string;
  /** The watch and the block of the cartography it reads, when it is one. */
  watch?: string;
  steps: Step[];
  /** Key of the conclusion text (what we found). */
  conclusion?: string;
}
