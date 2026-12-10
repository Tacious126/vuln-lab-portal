import { Link } from 'react-router-dom';
import { useLab } from '../lib/LabContext';
import { CHALLENGES, POINTS_PER_FLAG, HINT_COST } from '../lib/challenges';

export default function Home() {
  const { solved, hintsUsed, scoreFor, totalScore, maxScore, solvedCount, reset } = useLab();

  return (
    <div className="home">
      <section className="hero">
        <p className="eyebrow">Interactive web security lab</p>
        <h1>Hack the Northwind employee portal. Then fix it.</h1>
        <p className="lead">
          Northwind Logistics is a made-up trucking company with some very real security problems. Work
          through three hands-on challenges, capture a flag in each, then flip the lab into secure mode
          and watch the same attack fail.
        </p>
        <div className="row gap wrap">
          <Link to="/password" className="btn btn-primary">
            Start challenge 1
          </Link>
          <a href="#how" className="btn btn-ghost">
            How it works
          </a>
        </div>
      </section>

      <section className="scoreboard card">
        <div className="row-between wrap">
          <h2>Scoreboard</h2>
          <p className="score-big">
            {totalScore}
            <span> / {maxScore} pts</span>
          </p>
        </div>
        <div className="progress">
          <div className="progress-bar" style={{ width: `${(solvedCount / CHALLENGES.length) * 100}%` }} />
        </div>
        <p className="muted small">
          {solvedCount} of {CHALLENGES.length} flags captured · {POINTS_PER_FLAG} points per flag, minus{' '}
          {HINT_COST} for each hint used before solving.
        </p>
      </section>

      <section className="grid">
        {CHALLENGES.map((c) => (
          <Link key={c.id} to={c.path} className={`challenge-card ${solved[c.id] ? 'is-solved' : ''}`}>
            <div className="row-between">
              <span className="eyebrow">Challenge {c.number}</span>
              {solved[c.id] ? (
                <span className="badge badge-done">✓ {scoreFor(c.id)} pts</span>
              ) : (
                <span className="badge">{hintsUsed[c.id] ? `${hintsUsed[c.id]} hint(s)` : 'Not started'}</span>
              )}
            </div>
            <h3>{c.title}</h3>
            <p>{c.summary}</p>
            <p className="tag">{c.category}</p>
            <ul className="skills">
              {c.skills.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </Link>
        ))}
      </section>

      <section id="how" className="card">
        <h2>How it works</h2>
        <ol className="steps">
          <li>
            <strong>Read the briefing</strong> and poke at the vulnerable version of the app.
          </li>
          <li>
            <strong>Use hints if you need them.</strong> They're step by step, so beginners can follow
            along.
          </li>
          <li>
            <strong>Capture the flag</strong> (it looks like <code>NW&#123;...&#125;</code>) and submit it.
          </li>
          <li>
            <strong>Unlock the fix.</strong> See what went wrong, the vulnerable code next to the fixed code,
            and switch the lab to secure mode to test the defense yourself.
          </li>
        </ol>
        <p className="muted small">
          Everything runs in your browser with a simulated backend, so it's safe to attack. Yes, you could
          read the flags in the source code. That's like reading the answer key: allowed, but you won't
          learn much.
        </p>
        {solvedCount > 0 && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              let ok = true;
              try {
                ok = window.confirm('Reset all progress?');
              } catch {
                /* confirm can be blocked in embedded previews */
              }
              if (ok) reset();
            }}
          >
            Reset progress
          </button>
        )}
      </section>
    </div>
  );
}
