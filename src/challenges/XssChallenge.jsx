import { useEffect, useMemo, useRef, useState } from 'react';
import ChallengeShell from '../components/ChallengeShell';
import CodeCompare from '../components/CodeCompare';
import { useLab } from '../lib/LabContext';

const ADMIN_COOKIE = 'session=7f3a9c2e41d8b6a0; role=admin; recovery=NW{c00k13_m0nst3r_xss}';
const SAM_COOKIE = 'session=c19e04b7aa6f2d35; role=user';

const SEED_POSTS = [
  { author: 'Marcus Wilson (IT)', body: 'I review every new post on this board each morning. Keep it work related, please.' },
  { author: 'Tom Nguyen', body: 'Reminder: torque wrenches go back on the shadow board at the end of every shift.' },
  { author: 'Lena Brooks', body: 'Night dispatch coffee maker is fixed! Thanks to whoever ordered the part.' },
];

const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

// Builds the bulletin board page the "server" sends to whoever opens it.
// It runs inside a sandboxed iframe with no access to this site, no network,
// and a fake cookie, so injected scripts are contained.
function buildBoardHtml(posts, cookie, secure) {
  const nonce = Math.random().toString(36).slice(2);
  const render = (text) => (secure ? escapeHtml(text) : text); // <- the whole bug lives here

  // Secure mode adds a Content Security Policy as a second layer: only scripts
  // carrying the nonce can run, so injected <script> tags and onerror= handlers are blocked.
  const csp = secure
    ? `default-src 'none'; style-src 'unsafe-inline'; img-src data:; script-src 'nonce-${nonce}'`
    : `default-src 'none'; style-src 'unsafe-inline'; img-src data:; script-src 'unsafe-inline'`;

  return `<!doctype html><html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<script nonce="${nonce}">
(function () {
  var send = function (kind, data) { parent.postMessage({ source: 'nw-xss', kind: kind, data: String(data) }, '*'); };
  try { Object.defineProperty(document, 'cookie', { get: function () { return ${JSON.stringify(cookie)}; }, set: function () {} }); } catch (e) {}
  window.alert = function (m) { send('alert()', m); };
  window.confirm = window.prompt = window.alert;
  window.fetch = function (u) { send('fetch()', u); return new Promise(function () {}); };
  var logFn = console.log; console.log = function (m) { send('console.log()', m); logFn.apply(console, arguments); };
  var desc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  Object.defineProperty(HTMLImageElement.prototype, 'src', {
    get: function () { return desc.get.call(this); },
    set: function (v) { if (/^https?:/i.test(v)) send('image request', v); desc.set.call(this, v); }
  });
})();
</script>
<style>
  body { font: 15px/1.5 system-ui, -apple-system, sans-serif; margin: 0; padding: 12px; color: #111827; background: #fff; }
  h1 { font-size: 16px; margin: 0 0 10px; }
  .post { border: 1px solid #e5e7eb; border-radius: 8px; padding: 8px 10px; margin-bottom: 8px; }
  .author { font-weight: 600; font-size: 13px; color: #1d4ed8; }
  .body { margin: 2px 0 0; word-break: break-word; }
</style></head><body>
<h1>📌 Shop bulletin board</h1>
${posts
  .map((p) => `<div class="post"><div class="author">${escapeHtml(p.author)}</div><div class="body">${render(p.body)}</div></div>`)
  .join('\n')}
</body></html>`;
}

export default function XssChallenge() {
  const { secure } = useLab();
  const isSecure = Boolean(secure.xss);
  const [posts, setPosts] = useState(SEED_POSTS);
  const [draft, setDraft] = useState('');
  const [viewer, setViewer] = useState('sam');
  const [visit, setVisit] = useState(0);
  const [log, setLog] = useState([]);
  const frameRef = useRef(null);

  const cookie = viewer === 'admin' ? ADMIN_COOKIE : SAM_COOKIE;
  const html = useMemo(() => buildBoardHtml(posts, cookie, isSecure), [posts, cookie, isSecure, visit]);

  // Collect anything the injected script "sends to the attacker".
  useEffect(() => {
    function onMessage(e) {
      if (e.source !== frameRef.current?.contentWindow) return;
      if (e.data?.source !== 'nw-xss') return;
      setLog((l) =>
        [{ viewer, kind: e.data.kind, data: e.data.data.slice(0, 300), t: new Date().toLocaleTimeString() }, ...l].slice(0, 12),
      );
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [viewer]);

  const stolen = log.find((entry) => entry.data.includes('NW{c00k13'));

  function post(e) {
    e.preventDefault();
    if (!draft.trim()) return;
    setPosts((p) => [...p, { author: 'Sam Carter (you)', body: draft }]);
    setDraft('');
    setViewer('sam');
  }

  return (
    <ChallengeShell
      id="xss"
      briefing={
        <>
          <p>
            The shop has an internal bulletin board. Anyone can post, and Marcus, the IT admin, reads every
            post each morning while logged in with his admin session.
          </p>
          <p>
            Post something that runs JavaScript in <strong>Marcus's</strong> browser and{' '}
            <strong>steals his session cookie</strong>. The cookie holds the flag. Anything your script
            reports through <code>alert()</code>, <code>console.log()</code> or <code>fetch()</code> shows up
            in the attacker log.
          </p>
        </>
      }
      hints={[
        'Post some HTML, like <b>hello</b>. Does it show up bold on the board? If so, the board is inserting your text as raw HTML.',
        'If HTML works, try a script. A classic test is <script>alert(1)</script>. Watch the attacker log.',
        "Your script is running as you so far. That's self-XSS and not very useful. Click the button to have Marcus open the board.",
        'Read the cookie with document.cookie. Try posting <img src=x onerror="alert(document.cookie)"> and then have Marcus open the board.',
      ]}
      fix={<XssFix />}
    >
      <div className="lab-block">
        <h3>✍️ Post to the board as Sam</h3>
        <form className="xss-form" onSubmit={post}>
          <textarea
            className="mono"
            rows={3}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write a post…"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck="false"
            aria-label="New post"
          />
          <div className="row gap wrap">
            <button className="btn btn-primary" type="submit">
              Post
            </button>
            {posts.length > SEED_POSTS.length && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPosts(SEED_POSTS)}>
                Delete my posts
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="lab-block">
        <div className="row-between wrap">
          <h3>
            Board as seen by:{' '}
            <span className={viewer === 'admin' ? 'viewer-admin' : ''}>
              {viewer === 'admin' ? 'Marcus Wilson (admin)' : 'Sam Carter (you)'}
            </span>
          </h3>
          <div className="row gap wrap">
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setViewer('admin');
                setVisit((v) => v + 1);
              }}
            >
              👤 Have Marcus open the board
            </button>
            {viewer === 'admin' && (
              <button className="btn btn-ghost btn-sm" onClick={() => setViewer('sam')}>
                Back to Sam's view
              </button>
            )}
          </div>
        </div>
        <iframe
          key={`${visit}-${viewer}-${isSecure}`}
          ref={frameRef}
          title="Shop bulletin board"
          className="board-frame"
          sandbox="allow-scripts"
          srcDoc={html}
        />
        <p className="muted small">
          The board runs in a sandboxed frame with a fake cookie and no network access, so nothing you
          post can leave this page.
        </p>
      </div>

      <div className="lab-block">
        <div className="row-between">
          <h3>🕵️ Attacker log</h3>
          {log.length > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={() => setLog([])}>
              Clear
            </button>
          )}
        </div>
        <ul className="req-log mono">
          {log.length === 0 && <li className="muted">Nothing captured yet</li>}
          {log.map((r, i) => (
            <li key={i} className="log-wrap">
              <span className="muted">{r.t}</span> [{r.viewer === 'admin' ? 'admin' : 'sam'}] {r.kind}:{' '}
              <span className="status-2">{r.data}</span>
            </li>
          ))}
        </ul>
        {stolen && (
          <div className="portal-view portal-admin">
            <p>Admin session hijacked. With this cookie you could log in as Marcus. The recovery value is your flag.</p>
          </div>
        )}
      </div>
    </ChallengeShell>
  );
}

function XssFix() {
  return (
    <>
      <h3>What went wrong</h3>
      <p>
        This is <strong>stored cross-site scripting (XSS)</strong>. The board saved your post and later
        inserted it into the page as raw HTML. The browser had no way to know your{' '}
        <code>&lt;img onerror=…&gt;</code> was data, so it ran it as code in the browser of everyone who
        viewed the board, including the admin. Your script ran with his session and read his cookie.
      </p>

      <h3>The fix: encode output for where it's going</h3>
      <CodeCompare
        vulnerable={`
// Inserting user content as HTML
postEl.innerHTML = post.body;

// React's escape hatch does the same
<div dangerouslySetInnerHTML={{ __html: post.body }} />
`}
        secure={`
// Insert as text: < becomes &lt; etc.
postEl.textContent = post.body;

// React escapes {} output by default
<div>{post.body}</div>

// If you truly need user HTML, sanitize it
el.innerHTML = DOMPurify.sanitize(post.body);
`}
      />
      <ul>
        <li>
          <strong>Encode output by default.</strong> Treat user input as text, not markup. Modern frameworks
          like React do this unless you opt out with <code>innerHTML</code> or{' '}
          <code>dangerouslySetInnerHTML</code>.
        </li>
        <li>
          <strong>Sanitize when HTML is a feature</strong> (rich text comments, for example) with a
          maintained library like DOMPurify. Don't write your own filter. Blocking the word{' '}
          <code>&lt;script&gt;</code> isn't enough, which is why the <code>onerror</code> payload works.
        </li>
        <li>
          <strong>Content Security Policy.</strong> Secure mode also sends a CSP that only allows scripts with
          a random nonce, so even if an injection slips through, inline scripts and event handlers won't run.
        </li>
        <li>
          <strong>HttpOnly cookies.</strong> Session cookies marked <code>HttpOnly</code> can't be read by
          JavaScript at all. That wouldn't stop the XSS, but it would have kept the session out of the
          attacker's hands.
        </li>
      </ul>
    </>
  );
}
