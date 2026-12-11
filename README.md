# Northwind Logistics Security Lab

An interactive web security lab I built to show hands-on offensive and defensive skills. You attack a fake company's employee portal, capture a flag in each challenge, then flip the app into **secure mode** and watch the same attack fail.

**[▶ Try the live demo](https://Tacious126.github.io/vuln-lab-portal/)**

<!-- Add screenshots here, e.g. ![Home](docs/home.png) -->

## Challenges

| # | Challenge | What you do | Maps to |
|---|-----------|-------------|---------|
| 1 | **Leaked Password Hashes** | Identify unsalted MD5 hashes in a leaked database dump, run a dictionary attack, and log in as the IT admin. Then compare against salted bcrypt with live, measured crack speeds. | OWASP A04:2025 Cryptographic Failures, A07:2025 Authentication Failures |
| 2 | **Broken Access Control (IDOR)** | Logged in as a regular employee, tamper with the record ID in the URL or the built-in API console to read the admin's private HR record. | OWASP A01:2025 Broken Access Control, CWE-639 |
| 3 | **Phishing Inbox** | Triage six emails. Spot lookalike domains, mismatched links, Reply-To tricks and Business Email Compromise, without flagging the real messages. | MITRE ATT&CK T1566 Phishing |
| 4 | **SQL Injection** | Bypass a login against a real SQLite database (running in the browser via WebAssembly), then use UNION-based injection in a search box to dump the users table. | OWASP A05:2025 Injection, CWE-89 |
| 5 | **Stored Cross-Site Scripting** | Post a payload to a shop bulletin board, get it to run in the admin's browser, and steal his session cookie. | OWASP A05:2025 Injection, CWE-79 |

Every challenge follows the same loop:

1. **Briefing** explains the scenario.
2. **Hints** reveal one step at a time (each costs points before you solve it).
3. **Capture the flag** in the vulnerable app.
4. **Unlock the fix**: what went wrong, vulnerable code next to fixed code, and a toggle that switches the lab to the secure version so you can test the defense yourself.

## Skills demonstrated

- **Password attacks:** hash identification, dictionary attacks, why salting matters, why bcrypt/Argon2 beat MD5, realistic GPU crack-rate math.
- **Access control testing:** reading HTTP requests, parameter tampering, the difference between authentication and authorization, server-side ownership checks.
- **Social engineering defense:** email header analysis, SPF/DKIM/DMARC, link inspection, BEC red flags and out-of-band verification.
- **Injection attacks:** SQL login bypass, UNION-based data extraction, stacked queries, stored XSS and session cookie theft.
- **Injection defenses:** parameterized queries, least-privilege database accounts, output encoding, HTML sanitizing, Content Security Policy with nonces, HttpOnly cookies.
- **Secure development:** each fix is shown as working code, not just a description.
- **Front-end engineering:** React 18, React Router, Vite, responsive layout that works on a phone, CI/CD to GitHub Pages with GitHub Actions.

## How it's built

- **React + Vite**, plain JavaScript, no UI framework.
- **Simulated backend** in `src/lib/fakeApi.js`. Everything runs in the browser, so the lab is safe to attack and free to host.
- **Real crypto:** password hashing uses actual MD5 (`spark-md5`) and bcrypt (`bcryptjs`), so the speed difference you see is measured live, not faked.
- **Real SQL:** the SQL injection challenge runs genuine SQLite compiled to WebAssembly (`sql.js`), loaded only when you open that challenge.
- **Contained XSS:** the bulletin board renders inside a sandboxed iframe (`sandbox="allow-scripts"`, no same-origin) with a strict CSP and a fake cookie, so injected scripts can't reach the real page or the network.
- **Flags** are verified against SHA-256 hashes with the Web Crypto API.
- **HashRouter** so routing works on GitHub Pages and the IDOR challenge still has an editable URL.
- Progress and score are saved in `localStorage`.

```
src/
  challenges/   one file per challenge (lab + fix breakdown)
  components/   shared challenge frame, layout, code compare
  data/         fake users, emails, wordlist
  lib/          fake API, flag checking, progress state
```

## Run it locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

## Deploy to GitHub Pages

1. Push this repo to GitHub (branch `main`).
2. In the repo, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` builds and deploys on every push.

## A note on "cheating"

Because this runs entirely in the browser, the flags are in the JavaScript bundle. Reading them in DevTools is like reading the answer key. In a real app, all of this logic lives on a server you can't see, which is exactly why the server-side checks shown in each fix matter.

Full walkthroughs are in [SOLUTIONS.md](SOLUTIONS.md) (spoilers).

## Disclaimer

Northwind Logistics, its employees, and its domains are fictional. This project is for education only. Only test systems you own or have written permission to test.

## About me

Built by Austin. I'm a fleet mechanic moving into penetration testing, with the Google Cybersecurity and Google IT Support certificates and ongoing practice on TryHackMe.

- GitHub: https://github.com/Tacious126
- LinkedIn: https://www.linkedin.com/in/austin-longo-818063139

## License

MIT
