import type { CSSProperties, ReactNode } from 'react';

interface AnimatedWordsProps {
  text: string;
  /** Something that sits right after the last word and comes in with it */
  endAdornment?: ReactNode;
  /** Seconds before the first word appears */
  delay?: number;
  /** Seconds between one word and the next */
  step?: number;
}

/**
 * Shows a line of text word by word: each word comes out of a soft blur with a small lift.
 * It splits at spaces only, never inside a word, so Arabic letters keep their joins. The words are
 * ordinary inline text, so line wrapping, right-to-left order and screen readers all work as for
 * plain text. The animation is in CSS (.word-in) and is switched off for reduced motion.
 */
export default function AnimatedWords({ text, endAdornment, delay = 0, step = 0.09 }: AnimatedWordsProps) {
  const words = text.split(' ').filter(Boolean);

  return (
    <>
      {words.map((word, i) => (
        <span key={`${i}-${word}`}>
          {i > 0 ? ' ' : null}
          <span
            className="word-in"
            style={{ ['--d' as string]: `${delay + i * step}s` } as CSSProperties}
          >
            {word}
            {i === words.length - 1 ? endAdornment : null}
          </span>
        </span>
      ))}
    </>
  );
}
