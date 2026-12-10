import { useState } from 'react';
import { useLab } from '../lib/LabContext';
import { getChallenge, HINT_COST } from '../lib/challenges';
import { checkFlag } from '../lib/flags';

// Shared frame for every challenge:
// briefing -> hints -> the lab itself -> flag submission -> fix (unlocked after solving)
export default function ChallengeShell({ id, briefing, hints, children, fix }) {
  const challenge = getChallenge(id);
  const { solved, secure } = useLab();
  const isSolved = Boolean(solved[id]);

  return (
    <div className="challenge">
      <div className="challenge-head">
        <p className="eyebrow">
          Challenge {challenge.number} · {challenge.difficulty}
        </p>
        <h1>{challenge.title}</h1>
        <div className="tags">
          <span className="tag">{challenge.category}</span>
          <span className="tag tag-soft">{challenge.secondary}</span>
        </div>
      </div>

      <section className="card">
        <h2>Briefing</h2>
        {briefing}
      </section>

      <Hints id={id} hints={hints} />

      <section className={`card lab ${secure[id] ? 'lab-secure' : 'lab-vuln'}`}>
        <div className="lab-head">
          <h2>The lab</h2>
          <span className={`mode-badge ${secure[id] ? 'mode-secure' : 'mode-vuln'}`}>
            {secure[id] ? 'Secure mode' : 'Vulnerable mode'}
          </span>
        </div>
        {children}
      </section>

      <FlagForm id={id} isSolved={isSolved} />

      <FixPanel id={id} isSolved={isSolved}>
        {fix}
      </FixPanel>
    </div>
  );
}

function Hints({ id, hints }) {
  const { hintsShown, spendHint, solved } = useLab();
  const used = hintsShown[id] || 0;
  const [open, setOpen] = useState(used > 0);

  return (
    <section className="card">
      <div className="row-between">
        <h2>Hints</h2>
        <button className="btn btn-ghost" onClick={() => setOpen((o) => !o)}>
          {open ? 'Hide' : 'Show'}
        </button>
      </div>
      {open && (
        <>
          <p className="muted small">
            Stuck? Reveal hints one at a time. Each one costs {HINT_COST} points
            {solved[id] ? ' (no cost now, you already solved it)' : ''}.
          </p>
          <ol className="hints">
            {hints.slice(0, used).map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ol>
          {used < hints.length ? (
            <button className="btn btn-secondary" onClick={() => spendHint(id)}>
              Reveal hint {used + 1} of {hints.length}
            </button>
          ) : (
            <p className="muted small">That's every hint. The full walkthrough is in SOLUTIONS.md.</p>
          )}
        </>
      )}
    </section>
  );
}

function FlagForm({ id, isSolved }) {
  const { markSolved, scoreFor } = useLab();
  const [value, setValue] = useState('');
  const [status, setStatus] = useState(null);

  async function submit(e) {
    e.preventDefault();
    if (!value.trim()) return;
    const ok = await checkFlag(id, value);
    if (ok) {
      markSolved(id);
      setStatus('ok');
    } else {
      setStatus('bad');
    }
  }

  if (isSolved) {
    return (
      <section className="card card-success">
        <h2>Flag captured</h2>
        <p>
          Nice work. You earned <strong>{scoreFor(id)} points</strong>. The fix breakdown below is now
          unlocked.
        </p>
      </section>
    );
  }

  return (
    <section className="card">
      <h2>Submit the flag</h2>
      <p className="muted small">Flags look like NW&#123;something_here&#125;.</p>
      <form className="flag-form" onSubmit={submit}>
        <input
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setStatus(null);
          }}
          placeholder="NW{...}"
          spellCheck="false"
          autoCapitalize="off"
          autoCorrect="off"
          aria-label="Flag"
        />
        <button className="btn btn-primary" type="submit">
          Submit
        </button>
      </form>
      {status === 'bad' && <p className="error small">Not quite. Check for typos and try again.</p>}
    </section>
  );
}

function FixPanel({ id, isSolved, children }) {
  const { secure, setSecure } = useLab();

  if (!isSolved) {
    return (
      <section className="card card-locked">
        <h2>How to fix it</h2>
        <p className="muted">
          Locked. Capture the flag to unlock the breakdown and the secure version of this lab.
        </p>
      </section>
    );
  }

  return (
    <section className="card">
      <div className="row-between wrap">
        <h2>How to fix it</h2>
        <label className="toggle">
          <input
            type="checkbox"
            checked={Boolean(secure[id])}
            onChange={(e) => {
              setSecure(id, e.target.checked);
              window.scrollTo({ top: document.querySelector('.lab')?.offsetTop - 80 || 0, behavior: 'smooth' });
            }}
          />
          <span className="toggle-track">
            <span className="toggle-thumb" />
          </span>
          <span>{secure[id] ? 'Secure version on' : 'Switch lab to secure version'}</span>
        </label>
      </div>
      <p className="muted small">
        Flip the switch, then try the same attack again in the lab above and watch it fail.
      </p>
      <div className="fix-body">{children}</div>
    </section>
  );
}
