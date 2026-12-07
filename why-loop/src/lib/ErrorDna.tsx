import { useEffect, useRef, useState } from 'react';
import { usePlugin } from '@remnote/plugin-sdk';
import { addCard, copyText } from './rem';
import {
  Attempt,
  calibrationNote,
  Conf,
  CONF_LABEL,
  GROUPS,
  isLucky,
  reportText,
  stats,
  TYPE,
  TYPES,
} from './dnaLogic';

/**
 * The Error DNA tab: log each practice question in a few taps
 * (how sure, right or wrong, why you missed), then see your patterns.
 */

const uid = () => Math.random().toString(36).slice(2, 10);
const WARN = '#F2994A';
const GOOD = '#36B37E';
const BAD = '#E5484D';
const BLUE = '#4C9AFF';
const CARD_PAGE = 'Error DNA cards';

const pill = (active: boolean, color = BLUE): React.CSSProperties => ({
  padding: '5px 10px',
  borderRadius: 999,
  border: '1px solid rgba(138,147,163,0.5)',
  background: active ? color : 'transparent',
  color: active ? 'white' : 'inherit',
  fontSize: 12,
  cursor: 'pointer',
  whiteSpace: 'nowrap',
});
const big = (color: string): React.CSSProperties => ({
  ...pill(true, color),
  flex: 1,
  padding: '10px 0',
  fontSize: 14,
  fontWeight: 600,
});
const field: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '6px 10px',
  borderRadius: 8,
  border: '1px solid rgba(138,147,163,0.5)',
  background: 'transparent',
  color: 'inherit',
  fontSize: 12,
  marginTop: 4,
};
const box: React.CSSProperties = { border: '1px solid rgba(138,147,163,0.3)', borderRadius: 10, padding: 10, marginTop: 8 };
const dim: React.CSSProperties = { opacity: 0.65 };

export interface ErrorDnaProps {
  attempts: Attempt[];
  courses: string[];
  /** Save one question; reMiss = also put it in the miss log for a re-test in a week. */
  onLog: (a: Attempt, reMiss: boolean) => void;
  onUndo: (id: string) => void;
}

export function ErrorDna({ attempts, courses, onLog, onUndo }: ErrorDnaProps) {
  const plugin = usePlugin();
  const [course, setCourse] = useState(() => attempts[0]?.c || '');
  const [src, setSrc] = useState(() => attempts[0]?.src || '');
  const [on, setOn] = useState(false);
  const [sess, setSess] = useState<string[]>([]);
  const [conf, setConf] = useState<Conf | null>(null);
  const [ok, setOk] = useState<boolean | null>(null);
  const [why, setWhy] = useState<string[]>([]);
  const [q, setQ] = useState('');
  const [right, setRight] = useState('');
  const [note, setNote] = useState('');
  const [days, setDays] = useState(14);
  const [only, setOnly] = useState('');
  const [openType, setOpenType] = useState<string | null>(null);
  const start = useRef(Date.now());
  const [, force] = useState(0);
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => force((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, [on]);

  const now = Date.now();
  const s = stats(attempts, now, days, only);
  const sessAtt = attempts.filter((a) => sess.includes(a.id));
  const secs = Math.round((now - start.current) / 1000);
  const needsWhy = ok === false || (ok === true && conf === 1);

  const reset = () => {
    setConf(null);
    setOk(null);
    setWhy([]);
    setQ('');
    setRight('');
    start.current = Date.now();
  };
  const commit = (okNow: boolean, confNow: Conf, whyNow: string[]) => {
    const a: Attempt = {
      id: uid(),
      t: Date.now(),
      c: course.trim(),
      src: src.trim() || undefined,
      conf: confNow,
      ok: okNow,
      why: whyNow.length ? whyNow : undefined,
      sec: Math.round((Date.now() - start.current) / 1000),
      q: q.trim() || undefined,
      right: right.trim() || undefined,
    };
    // wrong, or a lucky guess, comes back in a week if you wrote what it was about
    onLog(a, (!okNow || isLucky(a)) && !!(a.q || a.right));
    setSess((x) => [...x, a.id]);
    setNote('');
    reset();
  };
  const tapRight = (value: boolean) => {
    if (!conf) return;
    setOk(value);
    // right and not a guess: nothing more to ask
    if (value && conf !== 1) commit(true, conf, []);
  };
  const undo = () => {
    const id = sess[sess.length - 1];
    if (!id) return;
    onUndo(id);
    setSess((x) => x.slice(0, -1));
    reset();
  };

  /** Find or make the "Error DNA cards" page at the top level. */
  const cardPage = async () => {
    const found = await plugin.rem.findByName([CARD_PAGE], null);
    if (found) return found._id;
    const r = (await plugin.rem.createRem()) as any;
    await r.setText([CARD_PAGE]);
    try {
      await r.setIsDocument(true);
    } catch {
      // older RemNote
    }
    return r._id as string;
  };
  const makeTrapCard = async (id: string) => {
    const t = TYPE[id];
    const examples = attempts.filter((a) => (a.why || []).includes(id) && a.q).slice(0, 2).map((a) => a.q);
    try {
      const page = await cardPage();
      await addCard(
        plugin,
        page,
        `My trap "${t.label}": what do I do on the next question so it does not happen again?${examples.length ? ` (It got me on: ${examples.join('; ')})` : ''}`,
        t.fix
      );
      setNote(`Card added to your "${CARD_PAGE}" page. RemNote will space it like any card.`);
    } catch (e: any) {
      setNote(`Could not add the card: ${String(e?.message || e)}`);
    }
  };
  const makeMissCard = async (a: Attempt) => {
    const t = (a.why || []).map((w) => TYPE[w].label).join(', ');
    try {
      const page = await cardPage();
      await addCard(
        plugin,
        page,
        `${a.c ? `${a.c}: ` : ''}${a.q}. I fell for "${t || 'a trap'}". What is the right reasoning?`,
        `${a.right || '(add the right reason)'}${a.why?.[0] ? ` | Next time: ${TYPE[a.why[0]].fix}` : ''}`
      );
      setNote('Card added to your Error DNA cards page.');
    } catch (e: any) {
      setNote(`Could not add the card: ${String(e?.message || e)}`);
    }
  };

  const sessRight = sessAtt.filter((a) => a.ok).length;
  const sessDanger = sessAtt.filter((a) => !a.ok && a.conf === 3).length;
  const sessTypes: Record<string, number> = {};
  for (const a of sessAtt) for (const w of a.why || []) sessTypes[w] = (sessTypes[w] || 0) + 1;
  const sessTop = Object.entries(sessTypes).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...s.types.map((r) => r.n));
  const notedMisses = attempts.filter((a) => (!a.ok || isLucky(a)) && a.q).slice(0, 8);

  return (
    <>
      {/* ---------- Practice session ---------- */}
      <div style={{ ...box, borderColor: BLUE }}>
        {!on ? (
          <>
            <b style={{ fontSize: 13 }}>Doing practice questions?</b>
            <div style={dim}>Log each one here as you go. About 5 seconds a question. Works for any quiz, qbank or MCAT set.</div>
            <input style={field} list="wl-courses" placeholder="Course or test (for example BN 779, MCAT C/P)" value={course} onChange={(e) => setCourse(e.target.value)} />
            <input style={field} placeholder="Source, optional (UWorld, AAMC, Quiz 12)" value={src} onChange={(e) => setSrc(e.target.value)} />
            <button
              style={{ ...big(BLUE), width: '100%', marginTop: 8 }}
              onClick={() => {
                setOn(true);
                setSess([]);
                reset();
              }}
            >
              Start a session
            </button>
          </>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <b style={{ flex: 1, fontSize: 13 }}>
                Question {sessAtt.length + 1}
                <span style={dim}> · {course || 'no course'}</span>
              </b>
              <span style={{ ...dim, fontVariantNumeric: 'tabular-nums' }}>
                {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}
              </span>
            </div>
            <div style={{ marginTop: 8 }}>
              <div style={dim}>1. Before you check: how sure are you?</div>
              <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                {([1, 2, 3] as Conf[]).map((c) => (
                  <button key={c} style={conf === c ? big(BLUE) : { ...big(BLUE), background: 'transparent', color: 'inherit' }} onClick={() => setConf(c)}>
                    {CONF_LABEL[c]}
                  </button>
                ))}
              </div>
            </div>
            {conf && (
              <div style={{ marginTop: 8 }}>
                <div style={dim}>2. Now check it.</div>
                <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                  <button style={ok === true ? big(GOOD) : { ...big(GOOD), background: 'transparent', color: 'inherit' }} onClick={() => tapRight(true)}>
                    Right
                  </button>
                  <button style={ok === false ? big(BAD) : { ...big(BAD), background: 'transparent', color: 'inherit' }} onClick={() => tapRight(false)}>
                    Wrong
                  </button>
                </div>
              </div>
            )}
            {needsWhy && (
              <div style={{ marginTop: 8 }}>
                <div style={dim}>
                  3. {ok ? 'Lucky guess. What almost tripped you up?' : 'Why did you miss it? Tap all that fit. Be honest: careless counts.'}
                </div>
                {GROUPS.map((g) => (
                  <div key={g} style={{ marginTop: 6 }}>
                    <div style={{ fontSize: 11, fontWeight: 600, ...dim }}>{g}</div>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 2 }}>
                      {TYPES.filter((t) => t.group === g).map((t) => (
                        <button
                          key={t.id}
                          title={t.test}
                          style={pill(why.includes(t.id), WARN)}
                          onClick={() => setWhy((w) => (w.includes(t.id) ? w.filter((x) => x !== t.id) : [...w, t.id]))}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                {why.length > 0 && <div style={{ marginTop: 6, color: WARN }}>Next time: {TYPE[why[0]].fix}</div>}
                <input style={field} placeholder="What was it about? (a few words, optional)" value={q} onChange={(e) => setQ(e.target.value)} />
                <input style={field} placeholder="The right reason, in your words (optional)" value={right} onChange={(e) => setRight(e.target.value)} />
                <div style={{ ...dim, marginTop: 2 }}>Fill these in and it comes back for a re-test in one week.</div>
                <button style={{ ...big(BLUE), width: '100%', marginTop: 8 }} onClick={() => commit(!!ok, conf!, why)}>
                  {why.length ? 'Save, next question' : 'Save without a reason'}
                </button>
              </div>
            )}
            <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ flex: 1 }}>
                {sessAtt.length ? (
                  <>
                    {sessRight}/{sessAtt.length} right
                    {sessDanger ? <span style={{ color: BAD }}> · {sessDanger} sure but wrong</span> : null}
                  </>
                ) : (
                  <span style={dim}>Nothing logged yet</span>
                )}
              </span>
              {sessAtt.length > 0 && (
                <button style={pill(false)} onClick={undo}>
                  Undo last
                </button>
              )}
              <button style={pill(false)} onClick={() => setOn(false)}>
                End session
              </button>
            </div>
            {sessTop.length > 0 && (
              <div style={{ ...dim, marginTop: 4 }}>
                This session: {sessTop.map(([id, n]) => `${TYPE[id].label} ${n}`).join(' · ')}
              </div>
            )}
          </>
        )}
        {!on && sessAtt.length > 0 && (
          <div style={{ ...box, marginTop: 8 }}>
            <b>Last session: {sessRight}/{sessAtt.length} right</b>
            {sessDanger > 0 && <div style={{ color: BAD }}>{sessDanger} sure but wrong. Re-read those first: they are the misses that hurt most on test day.</div>}
            {sessTop[0] && (
              <div>
                Most common reason: <b>{TYPE[sessTop[0][0]].label}</b>. Next time: {TYPE[sessTop[0][0]].fix}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ---------- Dashboard ---------- */}
      <div style={box}>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <b style={{ flex: 1, fontSize: 13 }}>Your Error DNA</b>
          {[7, 14, 30].map((d) => (
            <button key={d} style={{ ...pill(days === d), padding: '2px 8px' }} onClick={() => setDays(d)}>
              {d} days
            </button>
          ))}
        </div>
        {courses.length > 1 && (
          <select style={field} value={only} onChange={(e) => setOnly(e.target.value)}>
            <option value="">All courses</option>
            {courses.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        )}
        {s.n === 0 ? (
          <div style={{ marginTop: 6 }}>No questions logged in this window yet. Start a session above.</div>
        ) : (
          <>
            <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
              {[
                ['Right', `${Math.round((100 * s.right) / s.n)}%`, `${s.right} of ${s.n}`, ''],
                ['Sure but wrong', String(s.danger), 'aim for 0', s.danger ? BAD : GOOD],
                ['Lucky guesses', String(s.lucky), 'right, but guessed', ''],
                ['Pace', s.pace ? `${s.pace}s` : 'n/a', 'per question', ''],
              ].map(([k, v, sub, col]) => (
                <div key={k} style={{ flex: 1, textAlign: 'center', border: '1px solid rgba(138,147,163,0.3)', borderRadius: 8, padding: '6px 2px' }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: col || undefined }}>{v}</div>
                  <div style={{ fontSize: 10 }}>{k}</div>
                  <div style={{ fontSize: 10, ...dim }}>{sub}</div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 10 }}>
              <b>Why you miss</b>
              {s.types.length === 0 ? (
                <div style={dim}>No reasons tagged yet. Tag them in a session.</div>
              ) : (
                <>
                  <div style={dim}>
                    {s.skillPct}% of your miss reasons are skill misses (reading and deciding). You can fix those without learning anything new.
                  </div>
                  {s.types.map((r, i) => {
                    const t = TYPE[r.id];
                    const trend = r.n > r.before ? `▲ from ${r.before}` : r.n < r.before ? `▼ from ${r.before}` : 'same';
                    return (
                      <div key={r.id} style={{ marginTop: 6 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }} onClick={() => setOpenType(openType === r.id ? null : r.id)}>
                          <span style={{ width: 150, fontWeight: i < 3 ? 600 : 400 }}>
                            {i < 3 ? `${i + 1}. ` : ''}
                            {t.label}
                          </span>
                          <div style={{ flex: 1, background: 'rgba(138,147,163,0.15)', borderRadius: 4, height: 10 }}>
                            <div style={{ width: `${(100 * r.n) / max}%`, background: i < 3 ? WARN : 'rgba(138,147,163,0.6)', height: 10, borderRadius: 4 }} />
                          </div>
                          <span style={{ width: 22, textAlign: 'right' }}>{r.n}</span>
                          <span style={{ width: 58, fontSize: 10, color: r.n > r.before ? BAD : r.n < r.before ? GOOD : undefined, ...(r.n === r.before ? dim : {}) }}>
                            {trend}
                          </span>
                        </div>
                        {openType === r.id && (
                          <div style={{ ...box, marginTop: 4 }}>
                            <div>
                              <span style={dim}>How to spot it: </span>
                              {t.test}
                            </div>
                            <div>
                              <span style={dim}>The fix: </span>
                              <b>{t.fix}</b>
                            </div>
                            <button style={{ ...pill(false), marginTop: 6 }} onClick={() => makeTrapCard(r.id)}>
                              Make a trap card
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                  <div style={{ ...dim, marginTop: 4 }}>Tap a reason for its fix. Trend compares with the {days} days before.</div>
                </>
              )}
            </div>

            <div style={{ marginTop: 10 }}>
              <b>How sure vs how right</b>
              {s.conf.map((r) => {
                const p = r.n ? Math.round((100 * r.right) / r.n) : 0;
                return (
                  <div key={r.conf} style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                    <span style={{ width: 50 }}>{CONF_LABEL[r.conf]}</span>
                    <div style={{ flex: 1, background: 'rgba(138,147,163,0.15)', borderRadius: 4, height: 10, position: 'relative' }}>
                      <div style={{ width: `${p}%`, background: r.conf === 3 && p < 85 && r.n >= 5 ? BAD : GOOD, height: 10, borderRadius: 4 }} />
                    </div>
                    <span style={{ width: 80, textAlign: 'right' }}>
                      {r.n ? `${p}% of ${r.n}` : 'none'}
                    </span>
                  </div>
                );
              })}
              <div style={{ marginTop: 4 }}>{calibrationNote(s)}</div>
            </div>

            {GROUPS.some((g) => s.groups[g]) && (
              <div style={{ marginTop: 10 }}>
                <b>By kind</b>
                <div style={{ display: 'flex', height: 12, borderRadius: 4, overflow: 'hidden', marginTop: 4 }}>
                  {GROUPS.filter((g) => s.groups[g]).map((g, i) => (
                    <div key={g} title={`${g}: ${s.groups[g]}`} style={{ flex: s.groups[g], background: ['#8E7CC3', '#4C9AFF', WARN, '#8A93A3'][GROUPS.indexOf(g)] }} />
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 2, fontSize: 11 }}>
                  {GROUPS.filter((g) => s.groups[g]).map((g) => (
                    <span key={g}>
                      <span style={{ color: ['#8E7CC3', '#4C9AFF', WARN, '#8A93A3'][GROUPS.indexOf(g)] }}>■</span> {g} {s.groups[g]}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
        <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
          <button
            style={pill(false)}
            onClick={async () =>
              setNote((await copyText(reportText(attempts, Date.now()))) ? 'Copied. Paste it to Claude on Sunday for your coach report.' : 'Could not copy from here.')
            }
          >
            Copy my week for Claude
          </button>
        </div>
        {note && <div style={{ marginTop: 4, color: GOOD }}>{note}</div>}
      </div>

      {notedMisses.length > 0 && (
        <div style={box}>
          <b>Recent misses with notes</b>
          <div style={dim}>Turn the ones that sting into a card aimed at your own mistake.</div>
          {notedMisses.map((a) => (
            <div key={a.id} style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 6 }}>
              <span style={{ flex: 1 }}>
                {a.q}
                <div style={dim}>
                  {CONF_LABEL[a.conf]}
                  {a.ok ? ', lucky' : ', wrong'}
                  {(a.why || []).length ? ` · ${(a.why || []).map((w) => TYPE[w].label).join(', ')}` : ''}
                </div>
              </span>
              <button style={pill(false)} onClick={() => makeMissCard(a)}>
                Make card
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
