// Flags are checked against SHA-256 hashes so the answer key isn't sitting
// in plain text. This is a speed bump, not real security: everything in a
// browser-only app can be read in DevTools. That's fine for a practice lab.
const FLAG_HASHES = {
  password: '9dae8816076bf2c47959d230a9eb34086f92370ba75aecbccc42a8309cbc5456',
  idor: 'da1dc9826d212e0919a702127c3fa7751707fe6fe4da3b9bb9b1d4a822767f6d',
  phishing: 'e391d3b0d653734227f73fd2491bb62cca98e4475179daafd865d68f1407da5c',
};

export async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function checkFlag(challengeId, input) {
  const hash = await sha256Hex(input.trim());
  return hash === FLAG_HASHES[challengeId];
}
