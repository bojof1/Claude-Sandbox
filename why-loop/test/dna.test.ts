import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calibrationNote, cleanAttempts, DAY, reportText, stats, topTrap, type Attempt } from '../src/lib/dnaLogic';
import { EMPTY, merge, normalize, type Data } from '../src/lib/data';

const now = Date.UTC(2026, 11, 6, 12);
let n = 0;
const A = (o: Partial<Attempt>): Attempt => ({ id: `a${n++}`, t: now - DAY, c: 'BN 779', conf: 2, ok: true, ...o });
const att: Attempt[] = [
  ...Array.from({ length: 6 }, () => A({ ok: true, conf: 3, sec: 60 })),
  A({ ok: false, conf: 3, why: ['misread'], q: 'NOT question', right: 'read the NOT', sec: 90 }),
  A({ ok: false, conf: 3, why: ['misread', 'fast'] }),
  A({ ok: false, conf: 2, why: ['misread'] }),
  A({ ok: false, conf: 1, why: ['gap'] }),
  A({ ok: true, conf: 1, why: ['mixup'], q: 'BLA vs CeA' }),
  A({ ok: false, conf: 2, why: ['misread'], t: now - 20 * DAY }),
  A({ ok: false, conf: 2, why: ['fast'], c: 'MCAT C/P' }),
];

test('stats count reasons, trends, danger and lucky', () => {
  const s = stats(att, now);
  assert.equal(s.n, 12);
  assert.deepEqual(s.types[0], { id: 'misread', n: 3, before: 1 });
  assert.equal(s.danger, 2);
  assert.equal(s.lucky, 1);
  assert.equal(s.skillPct, Math.round((100 * 5) / 7));
  assert.equal(s.pace, 60);
  assert.equal(stats(att, now, 14, 'MCAT C/P').n, 1);
});

test('top trap needs at least 3 misses of one kind', () => {
  assert.equal(topTrap(att, now)?.id, 'misread');
  assert.equal(topTrap(att.slice(0, 7), now), null);
});

test('calibration note flags sure-but-wrong', () => {
  assert.match(calibrationNote(stats(att, now)), /right 75% of the time/);
  assert.match(calibrationNote(stats([], now)), /at least 10/);
});

test('report text has the key numbers', () => {
  const r = reportText(att, now);
  assert.match(r, /Sure but wrong: 2/);
  assert.match(r, /Misread the question: 3/);
  assert.match(r, /MCAT C\/P: 0\/1/);
});

test('cleanAttempts drops bad rows and unknown reasons', () => {
  const c = cleanAttempts([{ id: 'x', t: 1, conf: 9, why: ['bogus', 'gap'] }, null, { t: 2 }]);
  assert.equal(c.length, 1);
  assert.equal(c[0].conf, 2);
  assert.deepEqual(c[0].why, ['gap']);
});

test('old saved data without attempts still loads, and attempts merge across devices', () => {
  assert.deepEqual(normalize({ lectures: [] }).att, []);
  const base: Data = { ...EMPTY };
  const mine: Data = { ...EMPTY, att: [att[0]] };
  const theirs: Data = { ...EMPTY, att: [att[1]] };
  assert.equal(merge(base, mine, theirs).att.length, 2);
});
