export const POINTS_PER_FLAG = 100;
export const HINT_COST = 10;

export const CHALLENGES = [
  {
    id: 'password',
    path: '/password',
    number: 1,
    short: 'Passwords',
    title: 'Leaked Password Hashes',
    summary:
      'A database dump leaked online. Crack the weak MD5 password hashes and log in as the IT admin.',
    category: 'OWASP A04:2025 Cryptographic Failures',
    secondary: 'OWASP A07:2025 Authentication Failures',
    difficulty: 'Beginner',
    skills: ['Hash identification', 'Dictionary attacks', 'Salting and bcrypt'],
  },
  {
    id: 'idor',
    path: '/idor',
    number: 2,
    short: 'IDOR',
    title: 'Broken Access Control (IDOR)',
    summary:
      "You're logged in as a regular employee. Find a way to read the admin's private record.",
    category: 'OWASP A01:2025 Broken Access Control',
    secondary: 'CWE-639: Authorization Bypass Through User-Controlled Key',
    difficulty: 'Beginner',
    skills: ['Reading HTTP requests', 'Parameter tampering', 'Server-side authorization'],
  },
  {
    id: 'phishing',
    path: '/phishing',
    number: 3,
    short: 'Phishing',
    title: 'Phishing Inbox',
    summary:
      'Six emails landed in your inbox. Report the phishing attempts and trust the real ones.',
    category: 'MITRE ATT&CK T1566: Phishing',
    secondary: 'Business Email Compromise (BEC)',
    difficulty: 'Beginner',
    skills: ['Sender analysis', 'Link inspection', 'SPF / DKIM / DMARC'],
  },
  {
    id: 'sqli',
    path: '/sqli',
    number: 4,
    short: 'SQLi',
    title: 'SQL Injection',
    summary:
      'The parts room app builds SQL by gluing strings together. Log in as the admin without the password.',
    category: 'OWASP A05:2025 Injection',
    secondary: 'CWE-89: SQL Injection',
    difficulty: 'Beginner',
    skills: ['Login bypass', 'UNION-based extraction', 'Parameterized queries'],
  },
  {
    id: 'xss',
    path: '/xss',
    number: 5,
    short: 'XSS',
    title: 'Stored Cross-Site Scripting',
    summary:
      "Post to the shop bulletin board and run JavaScript in the admin's browser to steal his session.",
    category: 'OWASP A05:2025 Injection',
    secondary: 'CWE-79: Cross-site Scripting',
    difficulty: 'Intermediate',
    skills: ['Stored XSS payloads', 'Session theft', 'Output encoding and CSP'],
  },
];

export const getChallenge = (id) => CHALLENGES.find((c) => c.id === id);
