import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ChallengeShell from '../components/ChallengeShell';
import CodeCompare from '../components/CodeCompare';
import { useLab } from '../lib/LabContext';
import { getEmployee, handleRequest } from '../lib/fakeApi';
import { CURRENT_SESSION } from '../data/users';

export default function IdorChallenge() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { secure } = useLab();
  const isSecure = Boolean(secure.idor);

  const [response, setResponse] = useState(null);
  const [log, setLog] = useState([]);
  const [consolePath, setConsolePath] = useState(`/api/employees/${id}`);
  const [consoleResult, setConsoleResult] = useState(null);

  // The profile page calls the API with whatever ID is in the URL.
  useEffect(() => {
    let cancelled = false;
    setResponse(null);
    setConsolePath(`/api/employees/${id}`);
    getEmployee(Number(id), CURRENT_SESSION, { secure: isSecure }).then((res) => {
      if (cancelled) return;
      setResponse(res);
      addLog('GET', `/api/employees/${id}`, res.status);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isSecure]);

  function addLog(method, path, status) {
    setLog((l) => [{ method, path, status, t: new Date().toLocaleTimeString() }, ...l].slice(0, 8));
  }

  async function sendConsole(e) {
    e.preventDefault();
    const res = await handleRequest('GET', consolePath, CURRENT_SESSION, { secure: isSecure });
    addLog('GET', consolePath.trim(), res.status);
    setConsoleResult(res);
  }

  const urlHash = `#/idor/employees/${id}`;

  return (
    <ChallengeShell
      id="idor"
      briefing={
        <>
          <p>
            You are signed in to the employee portal as <strong>Sam Carter</strong>, a diesel technician
            (employee #1047). You should only be able to see your own HR record.
          </p>
          <p>
            Somewhere in the portal is the IT administrator's private record. It contains the flag. Find a
            way to read it.
          </p>
        </>
      }
      hints={[
        'Look at the address bar mockup and the request log. What part of the request decides whose record comes back?',
        'Employee IDs look like they are handed out in order (1012, 1033, 1047...). What would the very first accounts be?',
        'Change the ID. You can edit the URL in your browser, use the "Jump to ID" box, or send a request in the API console.',
        'IT admin accounts are often created first. Try IDs near 1000.',
      ]}
      fix={<IdorFix />}
    >
      <div className="browser-mock">
        <div className="browser-bar">
          <span className="browser-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="browser-url mono">portal.northwind-logistics.com/{urlHash}</span>
        </div>
        <div className="browser-body">
          <div className="row-between wrap">
            <p className="muted small">Signed in as Sam Carter (#1047)</p>
            <JumpToId current={id} onGo={(n) => navigate(`/idor/employees/${n}`)} />
          </div>
          <ProfileCard response={response} viewingOwn={Number(id) === CURRENT_SESSION.userId} />
        </div>
      </div>

      <div className="lab-block">
        <h3>🧪 API console</h3>
        <p className="muted small">Send your own request, like you would with Burp Suite or curl.</p>
        <form className="console-form" onSubmit={sendConsole}>
          <span className="method mono">GET</span>
          <input
            className="mono"
            value={consolePath}
            onChange={(e) => setConsolePath(e.target.value)}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck="false"
            aria-label="Request path"
          />
          <button className="btn btn-primary" type="submit">
            Send
          </button>
        </form>
        <p className="muted small mono">Cookie: session=sam.carter (user #1047)</p>
        {consoleResult && (
          <pre className="response mono">
            HTTP/1.1 {consoleResult.status}
            {'\n'}
            {JSON.stringify(consoleResult.body, null, 2)}
          </pre>
        )}
      </div>

      <div className="lab-block">
        <h3>📡 Request log</h3>
        <ul className="req-log mono">
          {log.length === 0 && <li className="muted">No requests yet</li>}
          {log.map((r, i) => (
            <li key={i}>
              <span className="muted">{r.t}</span> {r.method} {r.path}{' '}
              <span className={`status status-${String(r.status)[0]}`}>{r.status}</span>
            </li>
          ))}
        </ul>
      </div>
    </ChallengeShell>
  );
}

function JumpToId({ current, onGo }) {
  const [val, setVal] = useState(current);
  useEffect(() => setVal(current), [current]);
  return (
    <form
      className="jump"
      onSubmit={(e) => {
        e.preventDefault();
        if (/^\d+$/.test(String(val).trim())) onGo(String(val).trim());
      }}
    >
      <label className="small muted" htmlFor="jump">
        Jump to ID
      </label>
      <input id="jump" inputMode="numeric" value={val} onChange={(e) => setVal(e.target.value)} />
      <button className="btn btn-secondary btn-sm" type="submit">
        Go
      </button>
    </form>
  );
}

function ProfileCard({ response, viewingOwn }) {
  if (!response) return <p className="muted">Loading…</p>;
  if (response.status === 403)
    return (
      <div className="alert alert-blocked">
        <strong>403 Forbidden.</strong> You don't have permission to view this record.
      </div>
    );
  if (response.status !== 200)
    return (
      <div className="alert">
        <strong>{response.status}.</strong> {response.body.error}
      </div>
    );

  const e = response.body;
  return (
    <div className={`profile ${!viewingOwn ? 'profile-leak' : ''}`}>
      {!viewingOwn && <p className="leak-banner">⚠ You are viewing someone else's private record</p>}
      <div className="profile-head">
        <div className="avatar">
          {e.name
            .split(' ')
            .map((p) => p[0])
            .join('')}
        </div>
        <div>
          <h3>{e.name}</h3>
          <p className="muted">
            {e.title} · {e.department}
          </p>
        </div>
      </div>
      <dl className="profile-grid">
        <dt>Employee ID</dt>
        <dd className="mono">{e.id}</dd>
        <dt>Email</dt>
        <dd>{e.email}</dd>
        <dt>Phone</dt>
        <dd>{e.phone}</dd>
        <dt>Hire date</dt>
        <dd>{e.hireDate}</dd>
        <dt>Pay rate</dt>
        <dd>{e.payRate}</dd>
        <dt>HR notes (private)</dt>
        <dd>{e.privateNotes}</dd>
      </dl>
    </div>
  );
}

function IdorFix() {
  return (
    <>
      <h3>What went wrong</h3>
      <p>
        This is an <strong>Insecure Direct Object Reference (IDOR)</strong>, also called Broken Object
        Level Authorization (BOLA) in API security. The server checked that you were{' '}
        <em>logged in</em> (authentication) but never checked whether you were <em>allowed to see that
        record</em> (authorization). It trusted the ID you sent.
      </p>
      <p>
        Hiding a link in the UI doesn't help. Anyone can edit a URL or replay a request with Burp Suite,
        curl, or the browser DevTools.
      </p>

      <h3>The fix</h3>
      <CodeCompare
        vulnerable={`
app.get('/api/employees/:id', requireLogin,
  async (req, res) => {
    const emp = await db.employees
      .findById(req.params.id);
    res.json(emp);
  });
`}
        secure={`
app.get('/api/employees/:id', requireLogin,
  async (req, res) => {
    const id = Number(req.params.id);
    const me = req.session.user;
    if (id !== me.id && me.role !== 'admin') {
      return res.status(403)
        .json({ error: 'Forbidden' });
    }
    const emp = await db.employees.findById(id);
    res.json(emp);
  });
`}
      />
      <ul>
        <li>
          <strong>Check ownership on the server, on every request.</strong> Deny by default and only allow
          the record's owner or a role that truly needs it.
        </li>
        <li>
          <strong>Return the same 403 for "not yours" and "doesn't exist"</strong> so attackers can't use
          error messages to map out valid IDs.
        </li>
        <li>
          <strong>Random IDs (UUIDs) are a nice extra, not the fix.</strong> IDs leak through logs, emails
          and links. The access check is what actually protects the data.
        </li>
        <li>
          <strong>Log and alert</strong> when one session requests lots of different IDs. That's what
          scraping looks like.
        </li>
      </ul>
    </>
  );
}
