import BulbIcon from './BulbIcon';
import { useBulbPulse } from '../lib/useBulbPulse';

/**
 * The small bulb that sits on the word "idea" in the headline. It is off until the visitor moves the
 * mouse (or touches the screen), and it lights up when the loader's bulb lands on it.
 */
export default function IdeaBulb() {
  const { lit } = useBulbPulse();
  return (
    <span
      data-idea-bulb
      aria-hidden="true"
      className="relative ms-[0.2em] inline-block h-[0.8em] w-[0.8em] align-[-0.08em]"
    >
      <span
        className="absolute -inset-[0.5em] rounded-full bg-[radial-gradient(closest-side,rgb(253_230_138/0.8),transparent)] transition-opacity duration-500"
        style={{ opacity: lit ? 1 : 0 }}
      />
      <BulbIcon lit={lit} className="relative h-full w-full text-[#365873]" />
    </span>
  );
}
