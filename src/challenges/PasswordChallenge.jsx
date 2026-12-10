import { useRef, useState } from 'react';
import SparkMD5 from 'spark-md5';
import bcrypt from 'bcryptjs';
import ChallengeShell from '../components/ChallengeShell';
import CodeCompare from '../components/CodeCompare';
import { useLab } from '../lib/LabContext';
import { LEAKED_USERS } from '../data/users';
import { WORDLIST } from '../data/wordlist';

const ADMIN_FLAG = 'NW{md5_1s_n0t_a_p4ssw0rd_h4sh}';

const md5 = (s) => SparkMD5.hash(s);
const fmt = (n) => Math.round(n).toLocaleString();

export default function PasswordChallenge() {
  const { secure } = useLab();
  const isSecure = Boolean(secure.password);

  return (
    <ChallengeShell
      id="password"
      briefing={
        <>
          <p>
            A file called <code>nw_users_backup.sql</code> was posted on a hacking forum. It contains
            Northwind's employee login table. The passwords aren't in plain text, but they are hashed.
          </p>
          <p>
            Your job: figure out the hashing scheme, crack what you can with the dictionary attack tool,
            and <strong>log in as the IT administrator</strong> to find the flag.
          </p>
        </>
      }
      hints={[
        'Each hash is 32 hex characters long. Which common hashing algorithm produces a 128-bit (32 hex character) output?',
        'Look closely at the table. Do any two users have the exact same hash? What does that tell you about salting?',
        'Run the dictionary attack. Fast, unsalted hashes like MD5 can be checked against a whole wordlist almost instantly.',
        'The admin is the user with the "admin" role. Use their cracked password in the login box.',
      ]}
      fix={<PasswordFix />}
    >
      <LeakedTable isSecure={isSecure} />
      <Cracker isSecure={isSecure} />
      <LoginBox isSecure={isSecure} />
    </ChallengeShell>
  );
}

function LeakedTable({ isSecure }) {
  const counts = LEAKED_USERS.reduce((acc, u) => ({ ...acc, [u.md5]: (acc[u.md5] || 0) + 1 }), {});
  return (
    <div className="lab-block">
      <h3>
        📄 nw_users_backup.sql <span className="muted small">({isSecure ? 'bcrypt, salted' : 'as leaked'})</span>
      </h3>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>id</th>
              <th>username</th>
              <th>role</th>
              <th>password_hash</th>
            </tr>
          </thead>
          <tbody>
            {LEAKED_USERS.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.username}</td>
                <td>{u.role}</td>
                <td className={`mono hash ${!isSecure && counts[u.md5] > 1 ? 'hash-dupe' : ''}`}>
                  {isSecure ? u.bcrypt : u.md5}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Cracker({ isSecure }) {
  const [results, setResults] = useState(null);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState({ tried: 0, ms: 0 });
  const [target, setTarget] = useState(LEAKED_USERS[1].username);
  const stopRef = useRef(false);

  // MD5: unsalted, so hash each word ONCE and compare against every user at the same time.
  function runMd5() {
    const start = performance.now();
    const lookup = {};
    for (const word of WORDLIST) lookup[md5(word)] = word;
    const ms = performance.now() - start;
    const found = LEAKED_USERS.map((u) => ({ username: u.username, password: lookup[u.md5] || null }));
    setProgress({ tried: WORDLIST.length, ms });
    setResults({ mode: 'md5', found, ms, rate: WORDLIST.length / (ms / 1000 || 0.001) });
  }

  // bcrypt: every user has their own salt, so the attacker has to redo the whole
  // wordlist for each user, and every guess is deliberately slow.
  async function runBcrypt() {
    const user = LEAKED_USERS.find((u) => u.username === target);
    stopRef.current = false;
    setRunning(true);
    setResults(null);
    const start = performance.now();
    let found = null;
    let tried = 0;
    for (const word of WORDLIST) {
      if (stopRef.current) break;
      tried++;
      if (bcrypt.compareSync(word, user.bcrypt)) {
        found = word;
        break;
      }
      setProgress({ tried, ms: performance.now() - start });
      await new Promise((r) => setTimeout(r, 0)); // let the UI update
    }
    const ms = performance.now() - start;
    setProgress({ tried, ms });
    setResults({
      mode: 'bcrypt',
      found: [{ username: user.username, password: found }],
      ms,
      rate: tried / (ms / 1000 || 0.001),
      stopped: stopRef.current,
    });
    setRunning(false);
  }

  return (
    <div className="lab-block">
      <h3>🔓 Dictionary attack tool</h3>
      <p className="muted small">
        Wordlist: {WORDLIST.length} common passwords, including a few based on the company name. Real
        attackers use lists with millions of entries.
      </p>

      {isSecure ? (
        <div className="row wrap gap">
          <label className="field-inline">
            Target
            <select value={target} onChange={(e) => setTarget(e.target.value)} disabled={running}>
              {LEAKED_USERS.map((u) => (
                <option key={u.id}>{u.username}</option>
              ))}
            </select>
          </label>
          {running ? (
            <button className="btn btn-secondary" onClick={() => (stopRef.current = true)}>
              Stop
            </button>
          ) : (
            <button className="btn btn-primary" onClick={runBcrypt}>
              Attack this one hash
            </button>
          )}
        </div>
      ) : (
        <button className="btn btn-primary" onClick={runMd5}>
          Run attack against all hashes
        </button>
      )}

      {isSecure && (running || results) && (
        <div className="progress">
          <div className="progress-bar" style={{ width: `${(progress.tried / WORDLIST.length) * 100}%` }} />
        </div>
      )}
      {(running || results) && (
        <p className="mono small">
          {fmt(progress.tried)} guesses · {(progress.ms / 1000).toFixed(2)}s ·{' '}
          {fmt(progress.tried / ((progress.ms || 1) / 1000))} guesses/sec in your browser
        </p>
      )}

      {results && (
        <ul className="crack-results">
          {results.found.map((r) => (
            <li key={r.username}>
              <span className="mono">{r.username}</span>
              {r.password ? (
                <span className="cracked mono">{r.password}</span>
              ) : (
                <span className="muted small">
                  {results.stopped ? 'stopped' : 'not in wordlist'}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      {isSecure && (
        <p className="note small">
          Notice the speed difference, and that you can only attack one user at a time now. Each salt is
          unique, so the same wordlist has to be re-run for every account.
        </p>
      )}
    </div>
  );
}

function LoginBox({ isSecure }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [result, setResult] = useState(null);
  const [failures, setFailures] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);

  function login(e) {
    e.preventDefault();
    if (isSecure && Date.now() < lockedUntil) {
      setResult({ type: 'locked' });
      return;
    }
    const user = LEAKED_USERS.find((u) => u.username === username.trim().toLowerCase());
    const ok = user && (isSecure ? bcrypt.compareSync(password, user.bcrypt) : md5(password) === user.md5);

    if (!ok) {
      const n = failures + 1;
      setFailures(n);
      if (isSecure && n >= 5) {
        setLockedUntil(Date.now() + 30_000);
        setFailures(0);
        setResult({ type: 'locked' });
      } else {
        // Same message whether the username or the password was wrong.
        setResult({ type: 'fail' });
      }
      return;
    }
    setFailures(0);
    setResult({ type: 'ok', user });
  }

  return (
    <div className="lab-block">
      <h3>🔐 Northwind employee portal login</h3>
      {result?.type === 'ok' ? (
        <div className={`portal-view ${result.user.role === 'admin' ? 'portal-admin' : ''}`}>
          <p>
            Signed in as <strong>{result.user.username}</strong> ({result.user.role})
          </p>
          {result.user.role === 'admin' ? (
            <>
              <p>Admin console · System recovery key:</p>
              <p className="flag-reveal mono">{ADMIN_FLAG}</p>
            </>
          ) : (
            <p className="muted">Regular employee dashboard. Nothing sensitive here. The admin is the target.</p>
          )}
          <button className="btn btn-ghost" onClick={() => setResult(null)}>
            Sign out
          </button>
        </div>
      ) : (
        <form className="login-form" onSubmit={login}>
          <input
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck="false"
          />
          <input
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button className="btn btn-primary" type="submit">
            Sign in
          </button>
          {result?.type === 'fail' && <p className="error small">Invalid username or password.</p>}
          {result?.type === 'locked' && (
            <p className="error small">Too many failed attempts. Try again in 30 seconds.</p>
          )}
          {isSecure && <p className="muted small">Secure mode: 5 failed tries locks sign-in for 30 seconds.</p>}
        </form>
      )}
    </div>
  );
}

function PasswordFix() {
  return (
    <>
      <h3>What went wrong</h3>
      <ul>
        <li>
          <strong>MD5 is a fast, general-purpose hash.</strong> It was built to check file integrity
          quickly, which is exactly what you don't want for passwords. Fast to compute means fast to
          guess.
        </li>
        <li>
          <strong>No salt.</strong> jreyes and tnguyen have the same hash, which means they have the
          same password. One guess cracked both, and one pass through the wordlist tested every account at
          once.
        </li>
        <li>
          <strong>Weak passwords.</strong> "Summer2024", "letmein" and the company name with a 1 on the end
          are all in common wordlists.
        </li>
      </ul>

      <h3>The fix</h3>
      <CodeCompare
        vulnerable={`
// Storing a password
const hash = crypto
  .createHash('md5')
  .update(password)
  .digest('hex');

// Checking a login
if (md5(input) === user.hash) login();
`}
        secure={`
// Storing a password (bcrypt adds a
// random salt automatically)
const hash = await bcrypt.hash(password, 12);

// Checking a login
if (await bcrypt.compare(input, user.hash)) {
  login();
}
`}
      />
      <ul>
        <li>
          Use a slow, salted password hashing algorithm built for the job: <strong>Argon2id</strong>,{' '}
          <strong>bcrypt</strong>, or <strong>scrypt</strong>. The cost factor makes every guess expensive,
          and you can raise it as hardware gets faster.
        </li>
        <li>Each user gets a unique random salt, so identical passwords produce different hashes.</li>
        <li>
          Slow hashing buys time, it doesn't make weak passwords safe. In secure mode the tool still
          cracks the weak ones, just much slower. Pair it with a <strong>breached-password check</strong>{' '}
          at signup, <strong>MFA</strong>, and <strong>login rate limiting</strong> (try 5 bad logins in
          secure mode).
        </li>
      </ul>

      <h3>Scaled up to a real attack</h3>
      <p className="muted small">
        Rough numbers for one high-end gaming GPU (RTX 4090) running hashcat against rockyou.txt (about 14
        million passwords). Speeds are approximate benchmark figures and vary by setup.
      </p>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th></th>
              <th>Guesses / sec</th>
              <th>Whole wordlist</th>
              <th>6 users</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>MD5, no salt</td>
              <td className="mono">~160 billion</td>
              <td>Under a millisecond</td>
              <td>Same pass covers everyone</td>
            </tr>
            <tr>
              <td>bcrypt, cost 10</td>
              <td className="mono">~5,700</td>
              <td>About 40 minutes</td>
              <td>About 4 hours (once per salt)</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="muted small">
        Real attacks add rules (capitalize, add years and symbols) that multiply the guesses by thousands.
        Against bcrypt that turns hours into months. Against MD5 it barely matters.
      </p>
    </>
  );
}
