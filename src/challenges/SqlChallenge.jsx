import { useEffect, useRef, useState } from 'react';
import SparkMD5 from 'spark-md5';
import ChallengeShell from '../components/ChallengeShell';
import CodeCompare from '../components/CodeCompare';
import { useLab } from '../lib/LabContext';
import { createDatabase, toTable } from '../lib/sqlDb';

const ADMIN_FLAG = 'NW{0r_1_3qu4l5_1_f0r3v3r}';
const md5 = (s) => SparkMD5.hash(s);

export default function SqlChallenge() {
  const { secure } = useLab();
  const isSecure = Boolean(secure.sqli);
  const dbRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(null);

  async function resetDb() {
    setReady(false);
    try {
      dbRef.current?.close();
      dbRef.current = await createDatabase();
      setReady(true);
    } catch (e) {
      setLoadError(String(e));
    }
  }

  useEffect(() => {
    resetDb();
    return () => dbRef.current?.close();
  }, []);

  return (
    <ChallengeShell
      id="sqli"
      briefing={
        <>
          <p>
            Northwind's parts room runs on an old inventory app. Rumor in the shop is that whoever wrote it
            built the database queries by gluing strings together.
          </p>
          <p>
            This is a <strong>real SQLite database</strong> running in your browser, so real SQL injection
            works here. Your goal: <strong>get into the admin account without knowing the password</strong>.
            For extra credit, use the parts search to pull data out of tables it was never meant to show.
          </p>
        </>
      }
      hints={[
        "Type a single quote ( ' ) in the username box and sign in. Look at the error and the query the app ran.",
        "Your input lands inside the quotes of username = '...'. If you close that quote yourself, everything after it becomes SQL instead of text.",
        'In SQLite, two dashes ( -- ) start a comment. Anything after them is ignored, including the password check.',
        "Try the username  admin' OR 1=1 --  (any password). OR 1=1 makes the WHERE clause true for every row, and the app logs you in as the first one.",
      ]}
      fix={<SqlFix />}
    >
      {loadError && <p className="error">Couldn't load the database engine: {loadError}</p>}
      {!ready && !loadError && <p className="muted">Starting SQLite…</p>}
      {ready && (
        <>
          <SqlLogin db={dbRef.current} isSecure={isSecure} />
          <PartsSearch db={dbRef.current} isSecure={isSecure} />
          <div className="lab-block">
            <button className="btn btn-ghost btn-sm" onClick={resetDb}>
              ↺ Reset database
            </button>
            <span className="muted small"> Broke something? This rebuilds every table.</span>
          </div>
        </>
      )}
    </ChallengeShell>
  );
}

function QueryBox({ query, bound }) {
  return (
    <div className="query-box">
      <span className="query-label">Query the server ran</span>
      <pre className="mono">{query}</pre>
      {bound && <span className="mono small bound">Bound values: {JSON.stringify(bound)}</span>}
    </div>
  );
}

function SqlLogin({ db, isSecure }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [result, setResult] = useState(null);

  function login(e) {
    e.preventDefault();
    const hash = md5(password);

    if (isSecure) {
      // FIXED: the query text never changes. Input is passed separately as data.
      const query = 'SELECT id, username, role FROM users WHERE username = ? AND password_hash = ?';
      const stmt = db.prepare(query);
      stmt.bind([username, hash]);
      const user = stmt.step() ? stmt.getAsObject() : null;
      stmt.free();
      setResult({ query, bound: [username, hash], user, error: user ? null : 'Invalid username or password.' });
      return;
    }

    // VULNERABLE: user input is pasted straight into the SQL string.
    const query = `SELECT id, username, role FROM users WHERE username = '${username}' AND password_hash = '${hash}'`;
    try {
      const table = toTable(db.exec(query));
      if (table && table.rows.length) {
        const [id, uname, role] = table.rows[0];
        setResult({ query, user: { id, username: uname, role } });
      } else {
        setResult({ query, error: 'Invalid username or password.' });
      }
    } catch (err) {
      // Leaking raw database errors to the user is its own vulnerability.
      setResult({ query, error: `SQLite error: ${err.message}`, raw: true });
    }
  }

  return (
    <div className="lab-block">
      <h3>🔐 Parts room login</h3>
      {result?.user ? (
        <div className={`portal-view ${result.user.role === 'admin' ? 'portal-admin' : ''}`}>
          <p>
            Signed in as <strong>{result.user.username}</strong> ({result.user.role})
          </p>
          {result.user.role === 'admin' ? (
            <>
              <p>Inventory admin panel · Purchasing override code:</p>
              <p className="flag-reveal mono">{ADMIN_FLAG}</p>
            </>
          ) : (
            <p className="muted">Regular parts room access. The admin account is the target.</p>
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
            className="mono"
          />
          <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button className="btn btn-primary" type="submit">
            Sign in
          </button>
          {result?.error && <p className={`error small ${result.raw ? 'mono' : ''}`}>{result.error}</p>}
        </form>
      )}
      {result && <QueryBox query={result.query} bound={result.bound} />}
    </div>
  );
}

function PartsSearch({ db, isSecure }) {
  const [q, setQ] = useState('brake');
  const [out, setOut] = useState(null);

  function search(e) {
    e.preventDefault();
    if (isSecure) {
      const query = "SELECT part_no, description, qty FROM parts WHERE description LIKE '%' || ? || '%'";
      try {
        const stmt = db.prepare(query);
        stmt.bind([q]);
        const rows = [];
        while (stmt.step()) rows.push(stmt.get());
        stmt.free();
        setOut({ query, bound: [q], table: { columns: ['part_no', 'description', 'qty'], rows } });
      } catch (err) {
        setOut({ query, bound: [q], error: 'Search failed.' });
      }
      return;
    }

    const query = `SELECT part_no, description, qty FROM parts WHERE description LIKE '%${q}%'`;
    try {
      // db.exec runs EVERY statement in the string, like some real database drivers do.
      setOut({ query, table: toTable(db.exec(query)) });
    } catch (err) {
      setOut({ query, error: `SQLite error: ${err.message}`, raw: true });
    }
  }

  return (
    <div className="lab-block">
      <h3>🔎 Parts search (extra credit)</h3>
      <p className="muted small">
        Can you make this search return something other than parts? Look up how a UNION SELECT works.
      </p>
      <form className="console-form" onSubmit={search}>
        <input
          className="mono"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck="false"
          aria-label="Search parts"
        />
        <button className="btn btn-primary" type="submit">
          Search
        </button>
      </form>
      {out && (
        <>
          <QueryBox query={out.query} bound={out.bound} />
          {out.error && <p className={`error small ${out.raw ? 'mono' : ''}`}>{out.error}</p>}
          {out.table && out.table.rows.length > 0 ? (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    {out.table.columns.map((c, i) => (
                      <th key={i}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {out.table.rows.map((r, i) => (
                    <tr key={i}>
                      {r.map((v, j) => (
                        <td key={j} className="mono">
                          {String(v)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            !out.error && <p className="muted small">No results.</p>
          )}
        </>
      )}
    </div>
  );
}

function SqlFix() {
  return (
    <>
      <h3>What went wrong</h3>
      <p>
        The app built its SQL by pasting your input into a string. The database can't tell where the
        developer's code ends and your text begins, so a single quote let you <strong>rewrite the
        query</strong>. With <code>admin' OR 1=1 --</code> the server ran:
      </p>
      <pre className="response mono">
        SELECT id, username, role FROM users{'\n'}WHERE username = 'admin' OR 1=1 --' AND password_hash = '...'
      </pre>
      <p>
        <code>OR 1=1</code> is true for every row, and <code>--</code> commented out the password check.
        The app took the first row returned, which was the admin.
      </p>

      <h3>The fix: parameterized queries</h3>
      <CodeCompare
        vulnerable={`
const sql =
  "SELECT * FROM users WHERE username = '" +
  username + "' AND password_hash = '" +
  hash + "'";

const user = db.prepare(sql).get();
`}
        secure={`
const sql =
  'SELECT * FROM users ' +
  'WHERE username = ? AND password_hash = ?';

// Input is sent as data, never as SQL
const user = db.prepare(sql).get(username, hash);
`}
      />
      <ul>
        <li>
          <strong>Use parameterized queries (prepared statements) everywhere.</strong> The SQL text is fixed
          and the input is passed separately, so a quote is just a character. Turn on secure mode and try the
          same payloads.
        </li>
        <li>
          <strong>Never show raw database errors.</strong> The error message told you exactly how the query
          was built. Log the details on the server and show users a generic message.
        </li>
        <li>
          <strong>Least privilege.</strong> The web app's database account should not be able to read every
          table, or run <code>DROP TABLE</code>. If you tried stacking a second statement in the parts
          search, you saw why.
        </li>
        <li>
          <strong>Input validation and a WAF are extra layers, not the fix.</strong> Attackers find ways
          around filters. Parameterization removes the bug itself.
        </li>
      </ul>
    </>
  );
}
