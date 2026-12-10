import { useState } from 'react';
import ChallengeShell from '../components/ChallengeShell';
import { useLab } from '../lib/LabContext';
import { EMAILS, PHISHING_FLAG, COMPANY_DOMAIN } from '../data/emails';

const domainOf = (addr) => addr.split('@')[1]?.toLowerCase() || '';
const hostOf = (url) => {
  try {
    return new URL(url.startsWith('http') ? url : `https://${url}`).hostname.toLowerCase();
  } catch {
    return '';
  }
};

// Edit distance, used to catch lookalike domains like "northwlnd-logistics.com".
function distance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

// What a hardened mail system would flag automatically.
function securityWarnings(email) {
  const w = [];
  const d = domainOf(email.fromAddr);
  if (d !== COMPANY_DOMAIN && distance(d, COMPANY_DOMAIN) <= 2)
    w.push(`Lookalike domain: "${d}" is not "${COMPANY_DOMAIN}".`);
  if (email.auth.dmarc === 'fail') w.push('DMARC failed. With a p=reject policy this would be blocked before reaching you.');
  if (email.replyTo && domainOf(email.replyTo) !== d)
    w.push(`Replies go to ${email.replyTo}, a different domain than the sender.`);
  if (email.external && /ceo|\(.*\)/i.test(email.fromName) && ['gmail.com', 'outlook.com', 'yahoo.com'].includes(d))
    w.push('Display name looks like an executive, but the address is a free personal account.');
  for (const a of email.attachments) if (/\.(html?|exe|js|iso|zip)$/i.test(a)) w.push(`Risky attachment type: ${a}`);
  return w;
}

export default function PhishingChallenge() {
  const { secure } = useLab();
  const isSecure = Boolean(secure.phishing);
  const [selectedId, setSelectedId] = useState(EMAILS[0].id);
  const [answers, setAnswers] = useState({});

  const selected = EMAILS.find((e) => e.id === selectedId);
  const correctCount = EMAILS.filter((e) => answers[e.id] === (e.isPhish ? 'phish' : 'legit')).length;
  const allCorrect = correctCount === EMAILS.length;

  function answer(choice) {
    setAnswers((a) => ({ ...a, [selected.id]: choice }));
  }

  return (
    <ChallengeShell
      id="phishing"
      briefing={
        <>
          <p>
            You're Sam Carter again, checking email on a Monday. Some of these messages are real. Some are
            attacks.
          </p>
          <p>
            Open each email, inspect it, and choose <strong>Report phishing</strong> or{' '}
            <strong>Looks legit</strong>. Get all six right to earn the flag. Reporting a real email is a
            mistake too. Blocking everything isn't security, it just stops the business.
          </p>
        </>
      }
      hints={[
        "Don't trust the display name. Tap \"details\" to see the actual sender address, and read the domain one letter at a time.",
        'Tap any link to see where it really goes. The text of a link can say anything.',
        'Watch for pressure: urgency, threats, secrecy, money, gift cards, or changed bank details.',
        'External is not the same as malicious. A known vendor sending an expected shipping notice can be legit.',
      ]}
      fix={<PhishingFix />}
    >
      <div className="mail">
        <ul className="mail-list" role="listbox" aria-label="Inbox">
          {EMAILS.map((e) => {
            const a = answers[e.id];
            const right = a && a === (e.isPhish ? 'phish' : 'legit');
            return (
              <li key={e.id}>
                <button
                  className={`mail-item ${e.id === selectedId ? 'active' : ''}`}
                  onClick={() => setSelectedId(e.id)}
                >
                  <span className="mail-from">
                    {isSecure && e.external && <span className="ext-tag">EXTERNAL</span>}
                    {e.fromName}
                  </span>
                  <span className="mail-subject">{e.subject}</span>
                  <span className="mail-meta">
                    {e.time}
                    {a && <span className={`verdict ${right ? 'v-right' : 'v-wrong'}`}>{right ? '✓' : '✗'}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <EmailView
          key={selected.id}
          email={selected}
          isSecure={isSecure}
          answer={answers[selected.id]}
          onAnswer={answer}
          onRetry={() => setAnswers((a) => ({ ...a, [selected.id]: undefined }))}
        />
      </div>

      <div className="lab-block">
        <p>
          <strong>
            {correctCount} / {EMAILS.length}
          </strong>{' '}
          correct
        </p>
        {allCorrect && (
          <div className="portal-view portal-admin">
            <p>Every message handled correctly. Security team says thanks:</p>
            <p className="flag-reveal mono">{PHISHING_FLAG}</p>
          </div>
        )}
      </div>
    </ChallengeShell>
  );
}

function EmailView({ email, isSecure, answer, onAnswer, onRetry }) {
  const [showDetails, setShowDetails] = useState(isSecure);
  const warnings = isSecure ? securityWarnings(email) : [];
  const correct = answer && answer === (email.isPhish ? 'phish' : 'legit');

  return (
    <article className="mail-view">
      {isSecure && email.external && (
        <div className="banner banner-ext">
          CAUTION: This email came from outside the organization. Don't click links or open attachments
          unless you recognize the sender.
        </div>
      )}
      {warnings.length > 0 && (
        <div className="banner banner-warn">
          <strong>Mail filter warnings</strong>
          <ul>
            {warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      <h3 className="mail-title">{email.subject}</h3>
      <div className="mail-headers">
        <p>
          <strong>{email.fromName}</strong>{' '}
          <button className="link-btn small" onClick={() => setShowDetails((s) => !s)}>
            {showDetails ? 'hide details' : 'details'}
          </button>
        </p>
        {showDetails && (
          <div className="mono small header-details">
            <div>From: {email.fromAddr}</div>
            {email.replyTo && <div>Reply-To: {email.replyTo}</div>}
            <div>To: scarter@{COMPANY_DOMAIN}</div>
            <div>
              Authentication: SPF={email.auth.spf} DKIM={email.auth.dkim} DMARC={email.auth.dmarc}
            </div>
          </div>
        )}
      </div>

      <div className="mail-body">
        {email.body.map((block, i) =>
          typeof block === 'string' ? (
            <p key={i} style={{ whiteSpace: 'pre-line' }}>
              {block}
            </p>
          ) : block.link ? (
            <SafeLink key={i} text={block.link} href={block.href} isSecure={isSecure} />
          ) : null,
        )}
        {email.attachments.map((a) => (
          <p key={a} className="attachment">
            📎 {a}
          </p>
        ))}
      </div>

      {!answer ? (
        <div className="row gap wrap">
          <button className="btn btn-danger" onClick={() => onAnswer('phish')}>
            Report phishing
          </button>
          <button className="btn btn-secondary" onClick={() => onAnswer('legit')}>
            Looks legit
          </button>
        </div>
      ) : (
        <div className={`feedback ${correct ? 'feedback-right' : 'feedback-wrong'}`}>
          <p>
            <strong>{correct ? 'Correct.' : 'Not quite.'}</strong>{' '}
            {correct
              ? email.isPhish
                ? "This one's phishing. Here's what gave it away:"
                : "This one's real. Here's why it checks out:"
              : 'Take another look at the sender, the links and what the email is asking you to do.'}
          </p>
          {correct && (
            <ul>
              {(email.isPhish ? email.redFlags : email.explanation).map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          )}
          {!correct && (
            <button className="btn btn-secondary btn-sm" onClick={onRetry}>
              Try again
            </button>
          )}
        </div>
      )}
    </article>
  );
}

// Links never navigate. Tapping reveals the real destination, like hovering on desktop.
function SafeLink({ text, href, isSecure }) {
  const [open, setOpen] = useState(false);
  const mismatch = hostOf(text) && hostOf(text) !== hostOf(href);
  return (
    <p className="safe-link-wrap">
      <button className="safe-link" onClick={() => setOpen((o) => !o)}>
        {text}
      </button>
      {isSecure && mismatch && <span className="ext-tag warn-tag">LINK MISMATCH</span>}
      {open && (
        <span className="link-pop mono small">
          Actually goes to: <strong>{href}</strong>
        </span>
      )}
    </p>
  );
}

function PhishingFix() {
  return (
    <>
      <h3>Why phishing works</h3>
      <p>
        Phishing attacks people, not code. It's still one of the most common ways attackers get in, because
        a single click or reply can skip past every firewall. Most attacks use the same levers: urgency,
        authority, fear, and secrecy.
      </p>

      <h3>Technical defenses (what secure mode turned on)</h3>
      <ul>
        <li>
          <strong>SPF, DKIM and DMARC.</strong> SPF lists which servers may send for a domain, DKIM signs
          the message, and DMARC tells receivers what to do when those checks fail. A DMARC policy of{' '}
          <code>p=reject</code> stops spoofed mail from your own domain. Note the CEO email: authentication
          passed because it really was from Gmail. Authentication proves the domain, not the intent.
        </li>
        <li>
          <strong>External sender banners and tags</strong> so a message pretending to be internal stands
          out.
        </li>
        <li>
          <strong>Lookalike domain detection</strong> for names one or two characters away from yours.
        </li>
        <li>
          <strong>Link inspection and rewriting</strong>, plus blocking risky attachment types like .html
          and .exe.
        </li>
        <li>
          <strong>Phishing-resistant MFA</strong> (passkeys or FIDO2 security keys). Even if someone types
          their password into a fake page, the stolen password alone won't get the attacker in.
        </li>
      </ul>

      <h3>Process defenses</h3>
      <ul>
        <li>
          <strong>Verify payment changes out of band.</strong> Call the vendor at a number you already have,
          never one from the email. This one rule stops most Business Email Compromise losses.
        </li>
        <li>
          <strong>Make reporting easy</strong> with a one-click "Report phishing" button, and thank people
          who use it, even for false alarms.
        </li>
        <li>
          <strong>Short, regular training</strong> with realistic examples beats one long annual video.
        </li>
      </ul>
    </>
  );
}
