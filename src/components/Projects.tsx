import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Pill, Sparkles } from 'lucide-react';
import type { ProjectId } from '../i18n';

/** File name on the window tab at the top of each project card (same idea as the process window) */
export const TABS: Record<ProjectId, string> = {
  rukn: 'rukn/api.php',
  eyas: 'eyas/home',
  clinicflow: 'clinicflow/home',
  upclinic: 'upclinic/reception',
  dawak: 'my-medicine/home',
  bite: 'bite/menu.blade.php',
  tasksai: 'smarttask/ai-studio',
  inkode: 'inkode/feed.blade.php',
  abcquest: 'abc-quest/island',
  portfolio: 'nada/home',
};

/* ------------------------------------------------------------------ mockups, one per project */

/** Fades a part of the mockup in, one after another */
function Rise({ i, className, children }: { i: number; className?: string; children?: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.08 + i * 0.07, duration: 0.35, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ mockups, one per project */

/** Small grey text line used in the mockups */
function Bar({ className }: { className: string }) {
  return <div className={`h-1.5 rounded-full ${className}`} />;
}

/** Rukn: an API response next to the listing cards it feeds */
function RuknArt() {
  return (
    <div className="absolute inset-0 grid grid-cols-[1.05fr_1fr] gap-4 p-5 sm:p-7">
      <Rise i={0} className="font-mono-tabular overflow-hidden rounded-2xl bg-navy p-4 text-[10px] leading-relaxed text-ice sm:text-[11px]">
        <p>
          <span className="text-powder">GET</span> /api/v1/listings?city=gaza
        </p>
        <p>
          <span className="text-powder">200</span> OK · 48ms
        </p>
        <p className="mt-3 text-powder">{'{'}</p>
        <p className="ps-3">
          "data": [<span className="text-white">{'{'}</span>
        </p>
        <p className="ps-6">
          "type": <span className="text-[#9fb8ff]">"apartment"</span>,
        </p>
        <p className="ps-6">
          "rooms": <span className="text-[#9fb8ff]">3</span>,
        </p>
        <p className="ps-6">
          "duration": <span className="text-[#9fb8ff]">"6m"</span>
        </p>
        <p className="ps-3">
          <span className="text-white">{'}'}</span>, …]
        </p>
        <p className="text-powder">{'}'}</p>
      </Rise>
      <div className="flex flex-col gap-3">
        {['apartment', 'shop'].map((kind, n) => (
          <Rise key={kind} i={n + 1} className="rounded-2xl border border-powder/70 bg-white p-2.5">
            <div className="h-14 rounded-xl bg-[linear-gradient(135deg,var(--color-ice),var(--color-powder))] sm:h-20" />
            <Bar className="mt-2 w-3/4 bg-navy/70" />
            <div className="mt-1.5 flex items-center justify-between">
              <span className="font-mono-tabular text-[10px] text-muted">{kind}</span>
              <span className="font-mono-tabular text-[10px] font-bold text-royal">{n ? '$310' : '$420'}/mo</span>
            </div>
          </Rise>
        ))}
      </div>
    </div>
  );
}

/** EYAS: the admin panel (sidebar, stats, services table) with the public site peeking behind */
function EyasArt() {
  return (
    <div className="absolute inset-0 grid grid-cols-[64px_1fr] gap-3 p-5 sm:grid-cols-[84px_1fr] sm:p-7">
      <Rise i={0} className="flex flex-col gap-2 rounded-2xl bg-navy p-2.5">
        <span className="font-mono-tabular text-[10px] font-bold text-white">EYAS</span>
        {[0, 1, 2, 3, 4].map((n) => (
          <span key={n} className={`h-5 rounded-md ${n === 1 ? 'bg-royal' : 'bg-white/10'}`} />
        ))}
      </Rise>
      <div className="flex min-w-0 flex-col gap-3">
        <div className="grid grid-cols-3 gap-2">
          {[
            ['services', '12'],
            ['clients', '48'],
            ['posts', '96'],
          ].map(([k, v], n) => (
            <Rise key={k} i={n + 1} className="rounded-xl border border-powder/70 bg-white p-2">
              <span className="font-mono-tabular block text-[9px] text-muted sm:text-[10px]">{k}</span>
              <span className={`font-mono-tabular text-base font-bold sm:text-lg ${n === 0 ? 'text-royal' : 'text-navy'}`}>{v}</span>
            </Rise>
          ))}
        </div>
        <Rise i={4} className="flex-1 rounded-xl border border-powder/70 bg-white p-2.5">
          <div className="flex items-center justify-between">
            <Bar className="w-1/3 bg-navy/70" />
            <span className="font-mono-tabular rounded-full bg-cloud px-2 py-0.5 text-[9px] text-navy">AR · EN</span>
          </div>
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="mt-2.5 flex items-center gap-2">
              <span className="h-5 w-5 shrink-0 rounded-md bg-ice" />
              <Bar className="flex-1 bg-powder/80" />
              <span className={`h-3 w-8 rounded-full ${n === 2 ? 'bg-powder' : 'bg-royal/70'}`} />
            </div>
          ))}
        </Rise>
      </div>
    </div>
  );
}

/** Clinic Flow: one day of appointments across the chairs of the clinic */
function ClinicFlowArt() {
  const hours = ['09:00', '10:00', '11:00', '12:00', '13:00'];
  const slots: [number, number, number, boolean][] = [
    // chair, start row, length, highlighted
    [0, 0, 1, false],
    [1, 0, 2, true],
    [2, 1, 1, false],
    [0, 2, 2, false],
    [2, 3, 2, true],
    [1, 3, 1, false],
  ];
  return (
    <div className="absolute inset-0 flex flex-col p-5 sm:p-7">
      <Rise i={0} className="flex items-center justify-between">
        <span className="font-mono-tabular text-xs font-bold text-navy">Sun · 22 Nov</span>
        <span className="flex gap-1.5">
          {['chair 1', 'chair 2', 'chair 3'].map((c) => (
            <span key={c} className="font-mono-tabular rounded-full bg-cloud px-2 py-0.5 text-[9px] text-navy">
              {c}
            </span>
          ))}
        </span>
      </Rise>
      <Rise i={1} className="relative mt-3 grid flex-1 grid-cols-[40px_repeat(3,1fr)] grid-rows-5 gap-x-2 rounded-2xl border border-powder/70 bg-white p-2">
        {hours.map((h, r) => (
          <span key={h} style={{ gridRow: r + 1, gridColumn: 1 }} className="font-mono-tabular self-start text-[9px] text-muted">
            {h}
          </span>
        ))}
        {slots.map(([c, r, len, hot], n) => (
          <motion.div
            key={n}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.25 + n * 0.07, duration: 0.3 }}
            style={{ gridColumn: c + 2, gridRow: `${r + 1} / span ${len}` }}
            className={`m-0.5 rounded-lg p-1.5 ${hot ? 'bg-royal text-white' : 'bg-ice text-navy'}`}
          >
            <Bar className={`w-3/4 ${hot ? 'bg-white/80' : 'bg-navy/50'}`} />
            <span className="font-mono-tabular mt-1 block text-[8px] opacity-80">{hot ? 'root canal' : 'check-up'}</span>
          </motion.div>
        ))}
      </Rise>
    </div>
  );
}

/** Up-Clinic: a student's patient card and clinical training progress */
function UpClinicArt() {
  const reqs: [string, number][] = [
    ['fillings', 80],
    ['extractions', 55],
    ['scaling', 100],
    ['crowns', 30],
  ];
  return (
    <div className="absolute inset-0 grid grid-cols-2 gap-4 p-5 sm:p-7">
      <Rise i={0} className="rounded-2xl border border-powder/70 bg-white p-3">
        <div className="flex items-center gap-2">
          <span className="h-8 w-8 rounded-full bg-ice" />
          <div className="flex-1">
            <Bar className="w-3/4 bg-navy/70" />
            <span className="font-mono-tabular mt-1 block text-[9px] text-muted">patient #1042</span>
          </div>
        </div>
        <span className="font-mono-tabular mt-3 inline-flex rounded-full bg-royal px-2 py-0.5 text-[9px] text-white">diabetic · allergy</span>
        {[0, 1, 2].map((n) => (
          <div key={n} className="mt-2.5 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-royal" />
            <Bar className={`bg-powder ${n === 1 ? 'w-1/2' : 'w-4/5'}`} />
          </div>
        ))}
        <div className="font-mono-tabular mt-3 rounded-lg bg-cloud p-1.5 text-[9px] text-navy">next visit · Tue 10:30</div>
      </Rise>
      <Rise i={1} className="rounded-2xl bg-navy p-3">
        <span className="font-mono-tabular text-[10px] text-powder">training progress</span>
        {reqs.map(([k, v], n) => (
          <div key={k} className="mt-2.5">
            <div className="font-mono-tabular flex justify-between text-[9px] text-ice">
              <span>{k}</span>
              <span>{v}%</span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-white/10">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${v}%` }}
                transition={{ delay: 0.3 + n * 0.08, duration: 0.6, ease: 'easeOut' }}
                className={`h-full rounded-full ${v === 100 ? 'bg-white' : 'bg-[#9fb8ff]'}`}
              />
            </div>
          </div>
        ))}
      </Rise>
    </div>
  );
}

/** Dawak Bi-Idak: a medicine search and where it is available */
function DawakArt() {
  const pharmacies: [string, boolean][] = [
    ['pharmacy · 0.4 km', true],
    ['pharmacy · 1.2 km', true],
    ['pharmacy · 2.0 km', false],
  ];
  return (
    <div className="absolute inset-0 flex flex-col gap-3 p-5 sm:p-7">
      <Rise i={0} className="font-mono-tabular flex h-10 items-center gap-2 rounded-full border border-powder/70 bg-white px-4 text-xs text-navy">
        <Pill className="h-4 w-4 text-royal" aria-hidden="true" />
        paracetamol 500mg
        <span className="ms-auto h-4 w-px animate-pulse bg-navy" />
      </Rise>
      <div className="grid flex-1 grid-cols-[0.9fr_1.1fr] gap-3">
        <Rise i={1} className="flex flex-col items-center justify-center rounded-2xl bg-[linear-gradient(160deg,var(--color-ice),var(--color-cloud))] p-3">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white text-royal shadow-[0_6px_16px_rgba(213,168,141,0.24)]">
            <Pill className="h-7 w-7" aria-hidden="true" />
          </span>
          <Bar className="mt-3 w-2/3 bg-navy/70" />
          <Bar className="mt-1.5 w-1/2 bg-powder" />
        </Rise>
        <div className="flex flex-col gap-2">
          {pharmacies.map(([name, ok], n) => (
            <Rise key={name} i={n + 2} className="flex items-center gap-2 rounded-xl border border-powder/70 bg-white p-2">
              <span className={`h-2 w-2 shrink-0 rounded-full ${ok ? 'bg-royal' : 'bg-powder'}`} />
              <span className="font-mono-tabular flex-1 truncate text-[10px] text-navy">{name}</span>
              <span className={`font-mono-tabular rounded-full px-2 py-0.5 text-[9px] ${ok ? 'bg-royal text-white' : 'bg-cloud text-muted'}`}>
                {ok ? 'order' : 'out'}
              </span>
            </Rise>
          ))}
        </div>
      </div>
    </div>
  );
}

/** SmartTask: three columns of cards, and the AI splitting a task into steps */
function TasksAiArt() {
  const cols = [
    { name: 'todo', cards: 2 },
    { name: 'doing', cards: 2 },
    { name: 'done', cards: 1 },
  ];
  return (
    <div className="absolute inset-0 flex flex-col gap-3 p-5 sm:p-7">
      <div className="grid flex-1 grid-cols-3 gap-3">
        {cols.map((c, ci) => (
          <Rise key={c.name} i={ci} className="rounded-2xl bg-cloud/80 p-2">
            <p className="font-mono-tabular px-1 text-[10px] font-medium text-muted">{c.name}</p>
            {Array.from({ length: c.cards }, (_, n) => (
              <div key={n} className="mt-2 rounded-lg border border-powder/60 bg-white p-2">
                <Bar className={ci === 2 ? 'w-2/3 bg-royal/70' : 'w-3/4 bg-navy/60'} />
                <Bar className="mt-1.5 w-1/2 bg-powder" />
              </div>
            ))}
          </Rise>
        ))}
      </div>
      <Rise i={3} className="rounded-2xl border border-royal/40 bg-white p-3 shadow-[0_8px_24px_rgba(65,105,225,0.12)]">
        <span className="font-mono-tabular inline-flex items-center gap-1.5 text-[10px] font-bold text-royal">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          AI · split "launch the website" into 3 steps
        </span>
        <div className="mt-2 flex gap-2">
          {['design', 'build', 'test'].map((s, n) => (
            <motion.span
              key={s}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + n * 0.15 }}
              className="font-mono-tabular rounded-full bg-ice px-2.5 py-1 text-[10px] text-navy"
            >
              {n + 1}. {s}
            </motion.span>
          ))}
        </div>
      </Rise>
    </div>
  );
}

/** Inkode: a code editor, the line numbers and a cursor */
function InkodeArt() {
  const lines: [number, string][] = [
    [0, 'w-1/3 bg-royal/80'],
    [1, 'w-1/2 bg-navy/60'],
    [1, 'w-2/3 bg-powder'],
    [2, 'w-2/5 bg-[#9fb8ff]'],
    [2, 'w-1/2 bg-powder'],
    [1, 'w-1/4 bg-navy/60'],
    [0, 'w-1/6 bg-royal/80'],
  ];
  return (
    <div className="absolute inset-0 p-5 sm:p-7">
      <Rise i={0} className="h-full rounded-2xl bg-navy p-4">
        {lines.map(([indent, cls], n) => (
          <motion.div
            key={n}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 + n * 0.08 }}
            className="mt-2.5 flex items-center gap-3 first:mt-0"
          >
            <span className="font-mono-tabular w-4 text-end text-[10px] text-muted">{n + 1}</span>
            <span style={{ marginInlineStart: indent * 14 }} className={`h-2 rounded-full ${cls}`} />
            {n === 3 && <span className="h-3.5 w-0.5 animate-pulse bg-white" />}
          </motion.div>
        ))}
      </Rise>
    </div>
  );
}

export const ARTS: Record<ProjectId, () => ReactNode> = {
  rukn: RuknArt,
  eyas: EyasArt,
  clinicflow: ClinicFlowArt,
  upclinic: UpClinicArt,
  dawak: DawakArt,
  // Bite shows a real screenshot (see LINKS), so it has no drawn mockup
  bite: () => null,
  tasksai: TasksAiArt,
  inkode: InkodeArt,
  // ABC Quest shows a real screenshot (see LINKS), so it has no drawn mockup
  abcquest: () => null,
  // The portfolio shows a real screenshot of itself (see LINKS)
  portfolio: () => null,
};

/* ------------------------------------------------------------------ the cards */


/**
 * Links and media per project, the same in both languages. A button shows only when its link is
 * set: `live` for a deployed site, `code` for a public repository. `image` (a file in
 * public/projects) replaces the drawn mockup with a real screenshot.
 */
export const LINKS: Partial<Record<ProjectId, { live?: string; code?: string; image?: string }>> = {
  rukn: { image: '/projects/rukn-home.webp' },
  eyas: {
    image: '/assets/aistudio/web/screencapture-127-0-0-1-8000-2026-12-18-21_45_35_f51f26a3.webp',
  },
  dawak: {
    live: 'https://idea-team4.great-site.net/My-medicine/',
    image: '/assets/aistudio/web/screencapture-idea-team4-great-site-net-My-medicine-2026-12-18-22_18_31_fecbf4c7.webp',
  },
  bite: { code: 'https://github.com/nadamoq/Bite', image: '/projects/bite.webp' },
  clinicflow: {
    code: 'https://github.com/nadamoq/ClinicFlow',
    image: '/assets/aistudio/web/screencapture-127-0-0-1-8000-2026-07-16-23_07_07_e15e4bdf.webp',
  },
  upclinic: {
    image: '/assets/aistudio/web/Screenshot_2025-07-01_184640_8ac7cf8c.webp',
  },
  tasksai: {
    code: 'https://github.com/nadamoq/Smart_Task_withAi',
    image: '/assets/aistudio/web/screencapture-127-0-0-1-8000-dashboard-ai-2026-07-08-00_20_31_2898323c.webp',
  },
  inkode: {
    code: 'https://github.com/nadamoq/Inkode',
    image: '/assets/aistudio/web/screencapture-127-0-0-1-8000-2026-07-16-20_49_29_7db9b828.webp',
  },
  abcquest: { image: '/projects/abc-quest-main.webp' },
  portfolio: { image: '/projects/portfolio-home.webp' },
};

/** The small copy of a project's screenshot for cards and thumbnails (public/projects/thumbs):
 *  640px wide, so a page of cards does not decode the full-size captures. Make one for each image. */
export const thumbOf = (id: ProjectId) => `/projects/thumbs/${id}.webp`;

/** Size the mockups are drawn at; ArtFrame scales them to the card width */
const ART_W = 560;
const ART_H = 360;

export function ArtFrame({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.68);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / ART_W));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="relative aspect-[560/360] w-full overflow-hidden bg-mist/60">
      <div style={{ width: ART_W, height: ART_H, transform: `scale(${scale})` }} className="absolute top-0 left-0 origin-top-left">
        {children}
      </div>
    </div>
  );
}

