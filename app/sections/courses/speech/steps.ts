// The speech handed in for Rhetoric and Argumentation (2627_MD_APFG73), its stage cues and section titles removed,
// in its eight steps. For each step: its English name, its words, and the shape of its text, one bar per five words,
// each bar the mean length of those words (0.3 shortest to 1 longest). Generated from the text; do not edit by hand.

export interface SpeechStep {
  name: string;
  words: number;
  bars: number[];
}

export const STEPS: SpeechStep[] = [
  {
    name: 'Hook',
    words: 84,
    bars: [
      0.65, 0.53, 0.72, 0.39, 0.63, 0.63, 0.77, 0.63, 0.51, 0.65, 0.53, 0.67, 0.56, 0.56, 0.56, 0.63, 0.44,
    ],
  },
  {
    name: 'Narration',
    words: 87,
    bars: [
      0.7, 0.7, 0.56, 0.6, 0.81, 0.56, 0.88, 0.58, 0.56, 0.46, 0.91, 0.63, 0.67, 0.93, 0.72, 0.67, 0.49, 0.67,
    ],
  },
  { name: 'Question', words: 19, bars: [0.6, 0.91, 0.91, 0.79] },
  { name: 'Thesis', words: 34, bars: [0.49, 0.32, 0.53, 0.91, 0.91, 0.7, 0.64] },
  {
    name: 'Refutation',
    words: 94,
    bars: [
      0.67, 0.77, 0.46, 0.49, 0.65, 1.0, 0.63, 0.53, 0.39, 0.79, 0.6, 0.6, 0.79, 0.93, 0.93, 0.88, 0.6, 0.42,
      0.56,
    ],
  },
  {
    name: 'Argument',
    words: 218,
    bars: [
      0.3, 0.53, 0.49, 0.56, 0.51, 0.6, 0.74, 0.56, 0.7, 0.81, 0.86, 0.65, 0.58, 0.56, 0.74, 0.6, 0.77, 0.93,
      0.77, 0.6, 0.63, 0.53, 0.79, 0.72, 0.44, 0.58, 0.6, 0.39, 0.49, 0.53, 0.49, 0.79, 0.53, 0.7, 0.49, 0.39,
      0.46, 0.49, 0.46, 0.51, 0.37, 0.58, 0.42, 0.56,
    ],
  },
  { name: 'Exhortation', words: 43, bars: [0.7, 0.6, 0.65, 0.6, 0.77, 0.49, 0.53, 0.6, 0.67] },
  { name: 'Close', words: 20, bars: [0.37, 0.63, 0.6, 0.51] },
];
