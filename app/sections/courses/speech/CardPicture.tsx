// The speech's picture on the Courses page (DEC-120): its five minutes on one track, its eight steps one under the
// other, each placed where it falls in the speech and as long as its share of the words. Each step is drawn as the
// shape of its text, one bar per five words (steps.ts). One step is lit at a time, every 2 s, in the speech's order
// (courses.css, .speech-pic).
import { CardFrame } from '../CardFrame';
import { STEPS } from './steps';

/** The track: where the five minutes start and how wide they run; the step names sit to its left. */
const TRACK = { x: 146, w: 278 };
const ROW = 44;
const FIRST = 22;
const AXIS = FIRST + ROW * (STEPS.length - 1) + 40;
const TOTAL = STEPS.reduce((sum, s) => sum + s.words, 0);

/** Rounded to 0.01, so the picture drawn on the server and in the browser match to the digit (DEC-106). */
const round = (v: number) => Math.round(v * 100) / 100;
/** Where a count of words falls on the track. */
const at = (words: number) => round(TRACK.x + (words / TOTAL) * TRACK.w);

const rows = STEPS.map((step, i) => {
  const before = STEPS.slice(0, i).reduce((sum, s) => sum + s.words, 0);
  const pitch = (at(before + step.words) - at(before)) / step.bars.length;
  return {
    ...step,
    y: FIRST + ROW * i,
    bars: step.bars.map((h, j) => ({ x: round(at(before) + pitch * (j + 0.5)), h: round(3 + h * 15) })),
  };
});

export function SpeechCardPicture() {
  return (
    <CardFrame
      className="speech-pic"
      bounds={{ x: 0, y: 0, w: TRACK.x + TRACK.w, h: AXIS + 26 }}
      caption="THE SPEECH IN EIGHT STEPS"
      lines={['Five minutes, from the hook to the close.', 'Each step sized by its words.']}
    >
      {rows.map((row, i) => (
        // Its turn in the 16 s round: step i is lit from 2i s, so the light walks down the speech.
        <g key={row.name} className="speech-pic__step" style={{ animationDelay: `${(2 * i - 16) % 16}s` }}>
          <line
            x1={TRACK.x}
            x2={TRACK.x + TRACK.w}
            y1={row.y}
            y2={row.y}
            className="speech-pic__lane"
            strokeDasharray="2 6"
          />
          <text x="0" y={row.y + 5} className="speech-pic__name">
            {row.name.toUpperCase()}
          </text>
          <g className="speech-pic__bars">
            {row.bars.map((bar) => (
              <line key={bar.x} x1={bar.x} x2={bar.x} y1={row.y - bar.h} y2={row.y + bar.h} />
            ))}
          </g>
        </g>
      ))}
      <line x1={TRACK.x} x2={TRACK.x + TRACK.w} y1={AXIS} y2={AXIS} className="speech-pic__axis" />
      {[0, 1, 2, 3, 4, 5].map((minute) => (
        <line
          key={minute}
          x1={round(TRACK.x + (minute / 5) * TRACK.w)}
          x2={round(TRACK.x + (minute / 5) * TRACK.w)}
          y1={AXIS - 4}
          y2={AXIS + 4}
          className="speech-pic__axis"
        />
      ))}
      <text x={TRACK.x} y={AXIS + 22} className="speech-pic__time">
        0:00
      </text>
      <text x={TRACK.x + TRACK.w} y={AXIS + 22} className="speech-pic__time" textAnchor="end">
        5:00
      </text>
    </CardFrame>
  );
}
