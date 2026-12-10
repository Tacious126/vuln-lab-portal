import { NavLink, Link } from 'react-router-dom';
import { useLab } from '../lib/LabContext';
import { CHALLENGES } from '../lib/challenges';

// Update these with your own links before publishing.
const AUTHOR = {
  name: 'Austin',
  github: 'https://github.com/Tacious126',
  linkedin: 'https://www.linkedin.com/in/austin-longo-818063139',
};

export default function Layout({ children }) {
  const { totalScore, maxScore, solved } = useLab();

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand">
            <img src="favicon.svg" alt="" width="28" height="28" />
            <span>
              Northwind<span className="brand-sub"> Security Lab</span>
            </span>
          </Link>
          <nav className="nav">
            {CHALLENGES.map((c) => (
              <NavLink key={c.id} to={c.path} className="nav-link">
                <span className={`dot ${solved[c.id] ? 'dot-done' : ''}`} />
                <span className="nav-num">{c.number}</span>
                <span className="nav-label">{c.title.split(' (')[0]}</span>
              </NavLink>
            ))}
          </nav>
          <Link to="/" className="score-pill" title="Scoreboard">
            {totalScore}
            <span>/{maxScore}</span>
          </Link>
        </div>
      </header>

      <main className="main">{children}</main>

      <footer className="footer">
        <p>
          Built by {AUTHOR.name} ·{' '}
          <a href={AUTHOR.github} target="_blank" rel="noreferrer">
            GitHub
          </a>{' '}
          ·{' '}
          <a href={AUTHOR.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        </p>
        <p className="muted small">
          Northwind Logistics and everyone in it are fictional. Everything runs in your browser with a
          simulated backend. No real systems, accounts or data are involved.
        </p>
      </footer>
    </div>
  );
}
