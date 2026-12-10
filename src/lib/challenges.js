export const POINTS_PER_FLAG = 100;
export const HINT_COST = 10;

export const CHALLENGES = [
  {
    id: 'password',
    path: '/password',
    number: 1,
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
    title: 'Phishing Inbox',
    summary:
      'Six emails landed in your inbox. Report the phishing attempts and trust the real ones.',
    category: 'MITRE ATT&CK T1566: Phishing',
    secondary: 'Business Email Compromise (BEC)',
    difficulty: 'Beginner',
    skills: ['Sender analysis', 'Link inspection', 'SPF / DKIM / DMARC'],
  },
];

export const getChallenge = (id) => CHALLENGES.find((c) => c.id === id);
