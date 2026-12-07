/**
 * Error DNA: why you miss questions, and how sure you were.
 * Pure logic only (no RemNote calls), so it can be tested on its own.
 */

export const DAY = 24 * 60 * 60 * 1000;

export type Conf = 1 | 2 | 3; // 1 guess, 2 kinda, 3 sure
export const CONF_LABEL: Record<Conf, string> = { 1: 'Guess', 2: 'Kinda', 3: 'Sure' };

export interface Attempt {
  id: string;
  t: number;
  /** Course or test, for example BN 779 or MCAT C/P. */
  c: string;
  /** Where the question came from, for example UWorld or Quiz 12. */
  src?: string;
  conf: Conf;
  ok: boolean;
  /** Miss types (ids from TYPES). */
  why?: string[];
  /** Seconds spent on the question. */
  sec?: number;
  /** A few words on the question. */
  q?: string;
  /** The right reason, in your words. */
  right?: string;
}

export interface MissType {
  id: string;
  group: 'Know it' | 'Read it' | 'Decide it' | 'Other';
  label: string;
  /** How to tell it was this one. */
  test: string;
  /** What to do on the next question. */
  fix: string;
}

export const TYPES: MissType[] = [
  {
    id: 'gap',
    group: 'Know it',
    label: 'Never learned it',
    test: 'The answer felt brand new.',
    fix: 'Learn it the Why Loop way: map the reason, then make one why card.',
  },
  {
    id: 'crack',
    group: 'Know it',
    label: 'Knew it, could not use it',
    test: '"I knew that!" but did not connect it to this question.',
    fix: 'Make a card that makes you USE the fact in a mini case, not just recall it.',
  },
  {
    id: 'mixup',
    group: 'Know it',
    label: 'Mixed up look-alikes',
    test: 'You picked its twin.',
    fix: 'Make a compare card: the one detail that tells the two apart.',
  },
  {
    id: 'misread',
    group: 'Read it',
    label: 'Misread the question',
    test: 'Missed NOT, EXCEPT, FIRST, BEST, most likely, or a number.',
    fix: 'Before the choices, find the ask and circle any NOT, EXCEPT, FIRST or BEST.',
  },
  {
    id: 'noask',
    group: 'Read it',
    label: 'Did not name the question',
    test: 'You went to the choices before you knew what was being asked.',
    fix: 'Say what it is really asking in 5 words before you look at the choices.',
  },
  {
    id: 'clue',
    group: 'Read it',
    label: 'Skipped a key clue',
    test: 'A detail in the question pointed to the answer and you ignored it.',
    fix: 'For every detail, ask: why did they tell me this?',
  },
  {
    id: 'fast',
    group: 'Decide it',
    label: 'Jumped too fast',
    test: 'You picked the first answer that looked right.',
    fix: 'Say why each wrong choice is wrong before you lock in.',
  },
  {
    id: 'switch',
    group: 'Decide it',
    label: 'Overthought or switched',
    test: 'You had it, then talked yourself out of it, or made an easy one hard.',
    fix: 'Only switch if you find a clear fact that proves your first pick wrong.',
  },
  {
    id: 'anchor',
    group: 'Decide it',
    label: 'Locked on one detail',
    test: 'One word grabbed you and you ignored the rest.',
    fix: 'Pick the answer that explains ALL the details, not just one.',
  },
  {
    id: 'slip',
    group: 'Other',
    label: 'Math, units or time',
    test: 'Right idea, wrong number, or you ran out of time.',
    fix: 'Estimate first, write units at every step, and check your pace.',
  },
];
export const TYPE = Object.fromEntries(TYPES.map((x) => [x.id, x])) as Record<string, MissType>;
export const GROUPS: MissType['group'][] = ['Know it', 'Read it', 'Decide it', 'Other'];
/** Misses you can fix without learning anything new. */
export const isSkill = (id: string) => TYPE[id] && TYPE[id].group !== 'Know it';

/** Keep only well-formed attempts from saved data. */
export function cleanAttempts(x: any): Attempt[] {
  if (!Array.isArray(x)) return [];
  return x
    .filter((a) => a && typeof a === 'object' && typeof a.id === 'string' && Number.isFinite(a.t))
    .map((a) => ({
      ...a,
      c: String(a.c ?? ''),
      conf: ([1, 2, 3].includes(a.conf) ? a.conf : 2) as Conf,
      ok: !!a.ok,
      why: Array.isArray(a.why) ? a.why.filter((w: any) => typeof w === 'string' && TYPE[w]) : undefined,
    }));
}

/** Right but guessed: counts as a lucky hit, worth a re-test. */
export const isLucky = (a: Attempt) => a.ok && a.conf === 1;
/** Sure and wrong: the most dangerous miss. */
export const isDanger = (a: Attempt) => !a.ok && a.conf === 3;

export interface TypeRow {
  id: string;
  n: number;
  /** Count in the window before this one, for the trend arrow. */
  before: number;
}
export interface ConfRow {
  conf: Conf;
  n: number;
  right: number;
}
export interface Stats {
  n: number;
  right: number;
  /** Misses with at least one reason tagged. */
  tagged: number;
  types: TypeRow[];
  groups: Record<string, number>;
  /** Share of tagged reasons that are skill (not knowledge) misses, 0 to 100. */
  skillPct: number;
  conf: ConfRow[];
  danger: number;
  lucky: number;
  /** Median seconds per question, when timed. */
  pace: number | null;
}

const median = (xs: number[]) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
};

/** Stats for one window of days (default 14), with the window before it for trends. */
export function stats(all: Attempt[], now: number, days = 14, course = ''): Stats {
  const inCourse = course ? all.filter((a) => a.c === course) : all;
  const from = now - days * DAY;
  const cur = inCourse.filter((a) => a.t > from && a.t <= now);
  const prev = inCourse.filter((a) => a.t > from - days * DAY && a.t <= from);
  const count = (xs: Attempt[]) => {
    const m: Record<string, number> = {};
    for (const a of xs) if (!a.ok || isLucky(a)) for (const w of a.why || []) m[w] = (m[w] || 0) + 1;
    return m;
  };
  const cm = count(cur);
  const pm = count(prev);
  const types = Object.keys(cm)
    .map((id) => ({ id, n: cm[id], before: pm[id] || 0 }))
    .sort((a, b) => b.n - a.n || a.id.localeCompare(b.id));
  const groups: Record<string, number> = {};
  for (const r of types) groups[TYPE[r.id].group] = (groups[TYPE[r.id].group] || 0) + r.n;
  const total = types.reduce((s, r) => s + r.n, 0);
  const skill = types.filter((r) => isSkill(r.id)).reduce((s, r) => s + r.n, 0);
  const conf = ([3, 2, 1] as Conf[]).map((c) => {
    const xs = cur.filter((a) => a.conf === c);
    return { conf: c, n: xs.length, right: xs.filter((a) => a.ok).length };
  });
  return {
    n: cur.length,
    right: cur.filter((a) => a.ok).length,
    tagged: cur.filter((a) => (a.why || []).length).length,
    types,
    groups,
    skillPct: total ? Math.round((100 * skill) / total) : 0,
    conf,
    danger: cur.filter(isDanger).length,
    lucky: cur.filter(isLucky).length,
    pace: median(cur.map((a) => a.sec || 0).filter((s) => s > 0 && s < 30 * 60)),
  };
}

/** Your number one trap right now: needs at least 3 tagged misses of that type in the last 14 days. */
export function topTrap(all: Attempt[], now: number): MissType | null {
  const s = stats(all, now, 14);
  return s.types[0] && s.types[0].n >= 3 ? TYPE[s.types[0].id] : null;
}

/** One plain-language verdict on how well your confidence matches your results. */
export function calibrationNote(s: Stats): string {
  const sure = s.conf.find((r) => r.conf === 3)!;
  const guess = s.conf.find((r) => r.conf === 1)!;
  if (s.n < 10) return 'Log at least 10 questions to see this.';
  const surePct = sure.n ? Math.round((100 * sure.right) / sure.n) : null;
  if (surePct !== null && sure.n >= 5 && surePct < 85)
    return `When you feel sure, you are right ${surePct}% of the time. Aim for 90%+. Slow down on the ones you feel sure about and check one more detail.`;
  if (guess.n >= 5 && Math.round((100 * guess.right) / guess.n) > 60)
    return 'Your guesses are mostly right: you know more than you think. Trust your first reasoning more.';
  if (surePct !== null && sure.n >= 5) return `When you feel sure, you are right ${surePct}% of the time. Your confidence is well tuned.`;
  return 'Keep tapping how sure you are. The pattern shows up after a few sessions.';
}

const arrow = (r: TypeRow) => (r.n > r.before ? 'up' : r.n < r.before ? 'down' : 'same');

/** Text to paste to Claude for the Sunday coach report. */
export function reportText(all: Attempt[], now: number): string {
  const s = stats(all, now, 7);
  const s14 = stats(all, now, 14);
  const courses = [...new Set(all.filter((a) => a.t > now - 7 * DAY).map((a) => a.c).filter(Boolean))];
  const lines = [
    'ERROR DNA, LAST 7 DAYS (from my Why Loop plugin). Please be my coach:',
    'tell me in plain words the 3 things to fix next week and one drill for each.',
    '',
    `Questions: ${s.n}, right ${s.right} (${s.n ? Math.round((100 * s.right) / s.n) : 0}%).`,
    `Sure but wrong: ${s.danger}. Lucky guesses: ${s.lucky}.`,
    `How sure vs right: ${s.conf.map((r) => `${CONF_LABEL[r.conf]} ${r.right}/${r.n}`).join(', ')}.`,
    `Skill misses (fixable without new content): ${s.skillPct}% of tagged reasons.`,
    s.pace ? `Median time per question: ${s.pace} s.` : '',
    '',
    'Miss reasons this week (count, trend vs the week before):',
    ...s.types.map((r) => `- ${TYPE[r.id].label}: ${r.n} (${arrow(r)} from ${r.before})`),
    s.types.length ? '' : '- none tagged',
    `Top trap over 14 days: ${s14.types[0] ? `${TYPE[s14.types[0].id].label} (${s14.types[0].n})` : 'not enough data'}`,
    '',
    'By course:',
    ...courses.map((c) => {
      const x = stats(all, now, 7, c);
      return `- ${c}: ${x.right}/${x.n}${x.types[0] ? `, top reason ${TYPE[x.types[0].id].label}` : ''}`;
    }),
    '',
    'Misses I wrote notes on:',
    ...all
      .filter((a) => a.t > now - 7 * DAY && (!a.ok || isLucky(a)) && (a.q || a.right))
      .slice(0, 25)
      .map(
        (a) =>
          `- [${a.c || 'no course'}] ${a.q || '(no question text)'} | ${CONF_LABEL[a.conf]}${a.ok ? ', right (guess)' : ', wrong'} | ${(a.why || []).map((w) => TYPE[w].label).join(', ') || 'no reason'}${a.right ? ` | right reason: ${a.right}` : ''}`
      ),
  ];
  return lines.filter((l, i) => l !== '' || lines[i - 1] !== '').join('\n');
}
