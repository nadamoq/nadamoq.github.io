import type { ReactNode } from 'react';

/**
 * A heading with a few words picked out in the hijab color: wrap a word in *stars* in the text.
 * On a light background the word gets a soft marker stripe behind it (the dark text stays readable,
 * because the color is too light for text there); on a dark background the word itself takes the color.
 */
export default function Hl({ text, tone = 'light' }: { text: string; tone?: 'light' | 'dark' }) {
  const parts: ReactNode[] = [];
  text.split('*').forEach((chunk, i) => {
    if (i % 2 === 0) {
      if (chunk) parts.push(chunk);
    } else {
      parts.push(
        <mark
          key={i}
          className={
            tone === 'dark'
              ? 'bg-transparent text-sand'
              : 'rounded-sm bg-transparent px-1 text-inherit [background-image:linear-gradient(transparent_58%,rgba(213,168,141,0.55)_58%,rgba(213,168,141,0.55)_90%,transparent_90%)] [box-decoration-break:clone]'
          }
        >
          {chunk}
        </mark>,
      );
    }
  });
  return <>{parts}</>;
}
